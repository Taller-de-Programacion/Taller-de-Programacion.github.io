"""Revisa los links internos del sitio compilado. Falla si alguno está roto.

Uso: npm run build && python3 scripts/revisar_links.py
"""
import re
import sys
from html import unescape
from pathlib import Path
from urllib.parse import unquote, urlsplit

dist = Path(__file__).resolve().parent.parent / "dist"
paginas = {f: f.read_text(encoding="utf-8") for f in dist.rglob("*.html")}
if not paginas:
    sys.exit("No hay nada en dist/. Primero corré: npm run build")
ids = {f: {unescape(i) for i in re.findall(r'\sid="([^"]+)"', texto)} for f, texto in paginas.items()}


def destino(pagina, ruta):
    if not ruta:
        return pagina
    base = dist / ruta.lstrip("/") if ruta.startswith("/") else pagina.parent / ruta
    opciones = (base, Path(f"{base}.html"), base / "index.html")
    return next((o.resolve() for o in opciones if o.is_file()), None)


total, rotos = 0, []
for pagina, texto in paginas.items():
    for link in map(unescape, re.findall(r'\s(?:href|src)="([^"]+)"', texto)):
        if re.match(r"[a-z][a-z0-9+.-]*:|//", link, re.I):
            continue
        total += 1
        partes = urlsplit(link)
        archivo = destino(pagina, unquote(partes.path))
        ancla = unquote(partes.fragment)
        if not archivo or (ancla and archivo in ids and ancla not in ids[archivo]):
            rotos.append(f"{pagina.relative_to(dist)}: {link}")

print(f"{total} links internos, {len(rotos)} rotos")
if rotos:
    sys.exit("\n".join(rotos))
