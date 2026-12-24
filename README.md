# Taller de Programación

Sitio de la materia 7542/9508/TA045 - Taller de Programación. Está hecho con
[Astro](https://astro.build): el contenido se escribe en Markdown y YAML, y se
publica como HTML estático en GitHub Pages.

## Qué archivo editar

| Para cambiar | Archivo |
|---|---|
| Fechas, horario, feriados, material, entregas | `src/data/cursada.yaml` |
| Equipo docente | `src/data/docentes.yaml` |
| Enunciados de los TPs | `src/data/enunciados.yaml` |
| Salón de la fama | `src/data/proyectos.yaml` |
| Resultados de las encuestas | `src/data/encuestas.yaml` |
| Menú, dirección del Sercom | `src/data/sitio.yaml` |
| Texto de una página | `src/content/paginas/` |
| Noticias | `src/content/noticias/` |
| Notas técnicas | `src/content/notas/` |
| Links a otros sitios y PDFs en las notas técnicas | `src/data/notas_externas.yaml` |
| PDFs e imágenes | `public/assets/` (se enlazan como `/assets/archivo.pdf`) |
| Colores y tipografía | `src/styles/global.css` |

Para un cambio chico alcanza con editar el archivo desde la web de GitHub. Si un
YAML tiene un error (una fecha inválida, un PDF que no existe), la compilación
falla, indica el campo y el sitio publicado queda como estaba.

### Empezar un cuatrimestre

En `src/data/cursada.yaml` cambiá `cuatrimestre`, `primera_clase` y `feriados`.
La tabla de fechas de la portada se arma con los eventos del programa que abren o
cierran un TP; no hay que cargarlo aparte.
Las demás fechas se calculan solas, también las del calendario que se descarga o
se suscribe desde Clases (`/cursada.ics` y `/entregas.ics`). La noticia de inicio se crea con:

```shell
python3 scripts/inicio_de_clases.py 18/08/2026 01/12/2026
```

### Subir un enunciado

1. Guardá el PDF en `public/assets/enunciados/2026-2/` (año y cuatrimestre).
2. Agregalo en `src/data/enunciados.yaml`:

```yaml
- juego: Stardew Valley
  cursada: 2026-2
  pdf: 2026-2/stardew-valley.pdf
```

### Sumar un trabajo al salón de la fama

En `src/data/proyectos.yaml`, copiá el bloque de ejemplo que está al principio y
completalo. El video es el link de YouTube, tal como lo da el navegador.

### Agregar una noticia o una nota técnica

Creá un archivo `AAAA-MM-DD-titulo-sin-espacios.md` en `src/content/noticias/`
o en `src/content/notas/`. El nombre define la fecha y la dirección:

```markdown
---
titulo: Título de la nota
autor: Tu nombre
tema: Sockets y threads   # solo en las notas técnicas
etiquetas: [C++, Sockets]
---

Texto en Markdown.
```

Las notas se agrupan por `tema`. Los temas posibles están en `src/lib/temas.ts`;
para sumar uno, agregalo a esa lista.

### Agregar una página

Creá `src/content/paginas/mi-pagina.md`. Se publica en `/mi-pagina`:

```markdown
---
titulo: Mi página
guia: true        # opcional: la suma a la lista de guías
resumen: De qué trata.
---

Texto en Markdown.
```

Para que aparezca en el menú, agregala en `src/data/sitio.yaml`. Si el archivo
termina en `.mdx`, puede incluir `<Calendario />`, `<Cursada />`, `<Docentes />`,
`<Enunciados />`, `<Guias />`, `<Noticias />` y `<Proyectos />`.

## Verlo localmente

Hace falta [Node.js](https://nodejs.org) 22.23.4 o posterior.

```shell
npm install
npm run dev
```

`npm run build` valida y compila todo en `dist/`, igual que al publicar. Después,
`python3 scripts/revisar_links.py` busca links internos rotos; también corre en
cada pull request.
