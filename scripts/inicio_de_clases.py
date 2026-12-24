"""Crea la noticia de inicio de clases.

Uso: python3 scripts/inicio_de_clases.py 18/08/2026 01/12/2026
"""
import sys
from datetime import datetime
from pathlib import Path

if len(sys.argv) != 3:
    sys.exit(__doc__)

start, end = (datetime.strptime(arg, "%d/%m/%Y") for arg in sys.argv[1:])
if not (start < end and start.year == end.year):
    sys.exit("El fin tiene que ser posterior al inicio y del mismo año.")

first = start.month < 5
quarter_num, quarter_str = ("1er", "primer") if first else ("2do", "segundo")
month = min(3 if first else 8, start.month)

post = Path(__file__).with_name("inicio-de-clases.md").read_text(encoding="utf-8")
for tag, value in {
    "{year}": str(start.year),
    "{quarter_num}": quarter_num,
    "{quarter_str}": quarter_str,
    "{start_date}": f"{start:%d/%m/%Y}",
    "{end_date}": f"{end:%d/%m/%Y}",
}.items():
    post = post.replace(tag, value)

folder = Path(__file__).parent.parent / "src/content/noticias"
path = folder / f"{start.year}-{month:02}-01-Inicio-de-Clases-{quarter_str}-Cuat.-{start.year}.md"
if path.exists():
    sys.exit(f"Ya existe {path}")
path.write_text(post, encoding="utf-8")
print(f"Creado {path}")
