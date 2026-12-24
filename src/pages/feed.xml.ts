import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { descripcionSitio, sitio } from '../lib/datos';
import { fechaDe, publicaciones, resumenDe, urlDe } from '../lib/publicaciones';

export async function GET(context: APIContext) {
  const todas = [...(await publicaciones('noticias')), ...(await publicaciones('notas'))]
    .sort((a, b) => fechaDe(b.id).localeCompare(fechaDe(a.id)))
    .slice(0, 10);
  return rss({
    title: sitio.titulo,
    description: descripcionSitio,
    site: context.site!,
    trailingSlash: false,
    items: todas.map((p) => ({
      title: p.data.titulo,
      link: urlDe(p),
      pubDate: new Date(fechaDe(p.id)),
      categories: p.data.etiquetas,
      description: resumenDe(p),
      // En un lector de RSS los links tienen que ser absolutos.
      content: p.rendered?.html.replace(/(\s(?:href|src)=")(?=[/#])/g, (_, a) => a + context.site!.origin)
        .replaceAll(`${context.site!.origin}#`, `${new URL(urlDe(p), context.site)}#`),
    })),
  });
}
