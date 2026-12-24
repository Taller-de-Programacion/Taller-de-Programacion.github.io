import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { temas } from './lib/temas';

const paginas = defineCollection({
  loader: glob({ base: './src/content/paginas', pattern: '**/*.{md,mdx}' }),
  schema: z.strictObject({
    titulo: z.string(),
    // Las páginas con guia: true se listan en Trabajos prácticos, con su resumen.
    guia: z.boolean().default(false),
    resumen: z.string().optional(),
    enlaces: z.array(z.strictObject({ nombre: z.string(), url: z.string() })).default([]),
  }),
});

// Noticias y notas: el nombre del archivo (AAAA-MM-DD-titulo.md) da la fecha y la URL.
const publicaciones = <T extends z.ZodRawShape>(carpeta: string, campos: T) =>
  defineCollection({
    loader: glob({
      base: `./src/content/${carpeta}`,
      pattern: '*.md',
      generateId: ({ entry }) => {
        const id = entry.replace(/\.md$/, '');
        if (!/^\d{4}-\d{2}-\d{2}-./.test(id))
          throw new Error(`${carpeta}/${entry}: el nombre tiene que ser AAAA-MM-DD-titulo.md`);
        return id;
      },
    }),
    schema: z.strictObject({
      titulo: z.string(),
      autor: z.string().optional(),
      etiquetas: z.array(z.string()).default([]),
      ...campos,
    }),
  });

export const collections = {
  paginas,
  noticias: publicaciones('noticias', {}),
  notas: publicaciones('notas', { tema: z.enum(temas) }),
};
