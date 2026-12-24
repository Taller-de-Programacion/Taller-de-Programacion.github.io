// Lee y valida los YAML de src/data. Si algo está mal, la compilación falla
// con un mensaje que dice en qué archivo y en qué campo.
import { existsSync, statSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'astro/zod';
import cursadaYaml from '../data/cursada.yaml?raw';
import encuestasYaml from '../data/encuestas.yaml?raw';
import enunciadosYaml from '../data/enunciados.yaml?raw';
import docentesYaml from '../data/docentes.yaml?raw';
import notasExternasYaml from '../data/notas_externas.yaml?raw';
import proyectosYaml from '../data/proyectos.yaml?raw';
import sitioYaml from '../data/sitio.yaml?raw';
import { temas } from './temas';

function leer<T extends z.ZodType>(archivo: string, yaml: string, esquema: T): z.output<T> {
  let datos: any;
  try {
    datos = parse(yaml);
  } catch (e) {
    throw new Error(`Error en src/data/${archivo}: el YAML está mal escrito.\n${(e as Error).message}`);
  }
  const r = esquema.safeParse(datos);
  if (r.success) return r.data;
  const detalle = r.error.issues.map((i) => {
    // En las listas dice "Duck Game" en vez del número de elemento.
    const [primero, ...resto] = i.path;
    const nombre = typeof primero === 'number' ? (datos[primero]?.juego ?? datos[primero]?.rol ?? datos[primero]?.titulo) : undefined;
    return `  - ${[nombre ?? primero ?? '(raíz)', ...resto].join('.')}: ${i.message}`;
  });
  throw new Error(`Error en src/data/${archivo}:\n${detalle.join('\n')}`);
}

const esArchivo = (f: string) => statSync(f, { throwIfNoEntry: false })?.isFile() ?? false;
/** Si la dirección interna es una página, una publicación o un archivo de public/. */
function existeRuta(u: string) {
  if (['/', '/feed.xml', '/cursada.ics', '/entregas.ics'].includes(u)) return true;
  let ruta: string;
  try {
    ruta = decodeURIComponent(u.replace(/[?#].*/, ''));
  } catch {
    return false; // un % suelto
  }
  if (!ruta.startsWith('/')) return false;
  const post = ruta.match(/^\/(news|blog)\/(\d{4})\/(\d{2})\/(\d{2})\/(.+)\.html$/);
  return [
    `public${ruta}`,
    `src/pages${ruta}.astro`,
    `src/content/paginas${ruta}.md`,
    `src/content/paginas${ruta}.mdx`,
    ...(post ? [`src/content/${post[1] === 'news' ? 'noticias' : 'notas'}/${post.slice(2).join('-')}.md`] : []),
  ].some(esArchivo);
}
const url = z.string().refine((u) => /^https?:\/\//.test(u) || existeRuta(u), {
  error: (i) => `"${i.input}" no es una dirección válida, o no existe esa página o archivo`,
});
const cuatrimestre = z.string().regex(/^\d{4}-[12]$/, 'el cuatrimestre va como AAAA-1 o AAAA-2');
/** 2026-2 -> 2° cuatrimestre 2026 */
export const nombreCuatrimestre = (c: string) =>
  `${c.endsWith('1') ? 1 : 2}° cuatrimestre ${c.slice(0, 4)}`;
const enlace = z.strictObject({ nombre: z.string(), url });
const fecha = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'la fecha va como AAAA-MM-DD')
  .refine((f) => {
    const d = new Date(f);
    return !isNaN(+d) && d.toISOString().startsWith(f);
  }, 'esa fecha no existe');

const DIA = 86_400_000;
export const sumarSemanas = (f: string, n: number) =>
  new Date(Date.parse(f) + n * 7 * DIA).toISOString().slice(0, 10);

export const sitio = leer('sitio.yaml', sitioYaml, z.strictObject({
  titulo: z.string(),
  codigos: z.string(),
  catedra: z.string(),
  facultad: z.string(),
  github: url,
  sercom: url,
  menu: z.array(enlace.extend({ paginas: z.array(enlace).default([]) })),
  enlaces_guias: z.array(enlace),
}));

/** Para buscadores, vistas previas y el feed. No se ve en las páginas. */
export const descripcionSitio = `${sitio.titulo}, ${sitio.catedra}. ${sitio.facultad}.`;

export const docentes = leer('docentes.yaml', docentesYaml, z.array(z.strictObject({
  rol: z.string(),
  personas: z.array(z.union([
    z.string().transform((nombre) => ({ nombre, contacto: undefined, github: undefined })),
    z.strictObject({
      nombre: z.string(),
      contacto: z.string().optional(),
      github: z.string().regex(/^[A-Za-z\d](-?[A-Za-z\d])*$/, 'github lleva solo el usuario, sin @ ni la dirección').optional(),
    }),
  ])),
})));

export const notasExternas = leer('notas_externas.yaml', notasExternasYaml, z.array(z.strictObject({
  titulo: z.string(),
  tema: z.enum(temas),
  url,
})));

const masNuevoPrimero = (a: { cursada: string }, b: { cursada: string }) => b.cursada.localeCompare(a.cursada);

export const proyectos = leer('proyectos.yaml', proyectosYaml, z.array(z.strictObject({
  juego: z.string(),
  cursada: cuatrimestre,
  // Acepta la dirección completa del video en cualquiera de sus formas.
  video: z.string().transform((v, ctx) => {
    const id = v.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/)?.[1];
    if (id) return id;
    ctx.addIssue({ code: 'custom', message: `"${v}" no es un link a un video de YouTube` });
    return z.NEVER;
  }),
  equipo: z.array(z.string()).min(1),
  codigo: url.optional(),
  licencia: z.string().optional(),
  web: url.optional(),
}))).sort(masNuevoPrimero);

export const encuestas = leer('encuestas.yaml', encuestasYaml, z.array(z.strictObject({
  cursada: cuatrimestre,
  resultados: url,
}))).sort(masNuevoPrimero);

export const enunciados = leer('enunciados.yaml', enunciadosYaml, z.array(z.strictObject({
  juego: z.string(),
  cursada: cuatrimestre,
  pdf: z.string().refine((p) => existsSync(`public/assets/enunciados/${p}`), {
    error: (i) => `no existe public/assets/enunciados/${i.input}`,
  }),
}))).sort(masNuevoPrimero);

const REENTREGA = / \(reentrega\)$/;

export const cursada = leer('cursada.yaml', cursadaYaml, z.strictObject({
  cuatrimestre,
  primera_clase: fecha,
  horario: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d a ([01]\d|2[0-3]):[0-5]\d$/, 'el horario va como 18:00 a 22:00')
    .refine((h) => h.slice(0, 5) < h.slice(8), 'la clase tiene que terminar después de empezar'),
  feriados: z.array(fecha),
  trabajos: z.array(z.strictObject({
    nombre: z.string(),
    detalle: z.string().optional(),
  })),
  semanas: z.array(z.strictObject({
    tema: z.string().optional(),
    eventos: z.array(z.union([
      z.string().transform((texto) => ({ texto })),
      z.strictObject({
        texto: z.string().optional(),
        entrega: z.string().optional(),
        a_coordinar: z.string().optional(),
        abre: z.string().optional(),
        cierra: z.string().optional(),
      }).refine((e) => [e.texto, e.entrega, e.a_coordinar].filter(Boolean).length === 1),
    ], { error: 'un evento es un texto, "texto: ...", "entrega: ..." o "a_coordinar: ...", con abre o cierra opcionales' })
      .transform((e: { texto?: string; entrega?: string; a_coordinar?: string; abre?: string; cierra?: string }) => ({
        nombre: (e.texto ?? e.entrega ?? e.a_coordinar)!,
        tipo: e.entrega ? 'entrega' : e.a_coordinar ? 'a coordinar' : undefined,
        abre: e.abre,
        cierra: e.cierra,
      }))),
    material: z.array(z.strictObject({
      nombre: z.string(),
      tipo: z.enum(['slides', 'handout', 'slides + handout', 'código', 'enunciado']).optional(),
      url: url.optional(),
    })),
  })).min(1),
}).superRefine((c, ctx) => {
  c.feriados.forEach((f, i) => {
    const semanas = (Date.parse(f) - Date.parse(c.primera_clase)) / (7 * DIA);
    if (semanas < 0 || !Number.isInteger(semanas))
      ctx.addIssue({ code: 'custom', path: ['feriados', i], message: `${f} no cae en un día de clase` });
  });
  // Cada TP se abre una vez y se cierra en una semana posterior.
  const abiertos = new Map<string, number>();
  const cerrados = new Set<string>();
  c.semanas.forEach((s, i) => s.eventos.forEach((e, j) => {
    const error = (message: string) => ctx.addIssue({ code: 'custom', path: ['semanas', i, 'eventos', j], message });
    for (const tp of [e.abre, e.cierra])
      if (tp && !c.trabajos.some((t) => t.nombre === tp.replace(REENTREGA, ''))) error(`"${tp}" no está en trabajos`);
    if (e.cierra) {
      if (cerrados.has(e.cierra)) error(`"${e.cierra}" se cierra dos veces`);
      else if (!((abiertos.get(e.cierra) ?? Infinity) < i)) error(`"${e.cierra}" se cierra sin haberse abierto en una semana anterior`);
      cerrados.add(e.cierra);
    }
    if (e.abre) {
      if (abiertos.has(e.abre)) error(`"${e.abre}" se abre dos veces`);
      abiertos.set(e.abre, i);
    }
  }));
  for (const tp of abiertos.keys())
    if (!cerrados.has(tp)) ctx.addIssue({ code: 'custom', path: ['semanas'], message: `"${tp}" se abre pero ningún evento lo cierra` });
}));

type Semana = (typeof cursada.semanas)[number];
export type Fila = { numero: number; fecha: string; feriado: boolean } & Semana;

/** Semanas con fecha. En un feriado el tema y el material se corren y los eventos no. */
export function armarCalendario(c: Pick<typeof cursada, 'primera_clase' | 'feriados' | 'semanas'>): Fila[] {
  const clases = c.semanas.map(({ tema, material }) => ({ tema, material }));
  const filas: Fila[] = [];
  for (let i = 0; i < c.semanas.length || clases.some((m) => m.material.length || m.tema); i++) {
    const f = sumarSemanas(c.primera_clase, i);
    const feriado = c.feriados.includes(f);
    filas.push({
      numero: i + 1,
      fecha: f,
      feriado,
      eventos: c.semanas[i]?.eventos ?? [],
      ...((!feriado && clases.shift()) || { tema: undefined, material: [] }),
    });
  }
  return filas;
}

export const calendario = armarCalendario(cursada);

/** Los TPs con sus etapas (entrega y reentrega), según los eventos del programa. */
export const cronograma = cursada.trabajos.map((t) => ({
  ...t,
  etapas: calendario.flatMap((f, desde) => f.eventos.flatMap((e) => {
    if (e.abre?.replace(REENTREGA, '') !== t.nombre) return [];
    const hasta = calendario.findIndex((g) => g.eventos.some((x) => x.cierra === e.abre));
    const reentrega = REENTREGA.test(e.abre);
    const conEntrega = calendario[hasta].eventos.some((x) => x.cierra === e.abre && x.tipo === 'entrega');
    return [{ desde, hasta, reentrega, nombre: reentrega ? 'Reentrega' : conEntrega ? 'Entrega' : 'Cierre' }];
  })),
}));

export const fechaCorta = (f: string) =>
  `${Number(f.slice(8))}/${Number(f.slice(5, 7))}`;
export const fechaLarga = (f: string) =>
  new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(f));
