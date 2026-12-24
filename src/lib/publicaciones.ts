import { getCollection, type CollectionEntry } from 'astro:content';

export type Tipo = 'noticias' | 'notas';
// Prefijos de URL heredados del sitio anterior: no cambiarlos, hay links afuera.
export const prefijo: Record<Tipo, string> = { noticias: 'news', notas: 'blog' };

export const fechaDe = (id: string) => id.slice(0, 10);
export const urlDe = (p: CollectionEntry<Tipo>) =>
  `/${prefijo[p.collection]}/${fechaDe(p.id).replaceAll('-', '/')}/${p.id.slice(11)}.html`;

/** Comienzo del primer párrafo, para las vistas previas y el feed. */
export function resumenDe(p: CollectionEntry<Tipo>): string | undefined {
  const entidades: Record<string, string> = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' };
  const texto = [...(p.rendered?.html ?? '').matchAll(/<p>(.*?)<\/p>/gs)]
    .map((m) => m[1]
      .replace(/<[^>]+>/g, '')
      .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&(lt|gt|quot|apos|amp);/g, (_, n) => entidades[n])
      .replace(/\s+/g, ' ').trim())
    .find(Boolean);
  return texto && texto.length > 160 ? `${texto.slice(0, 160).replace(/\s+\S*$/, '')}…` : texto;
}

/** De la más nueva a la más vieja. */
export async function publicaciones(tipo: Tipo): Promise<CollectionEntry<Tipo>[]> {
  const lista: CollectionEntry<Tipo>[] = await getCollection(tipo);
  return lista.sort((a, b) => fechaDe(b.id).localeCompare(fechaDe(a.id)) || a.data.titulo.localeCompare(b.data.titulo, 'es'));
}
