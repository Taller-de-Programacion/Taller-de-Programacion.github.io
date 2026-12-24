import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://taller-de-programacion.github.io',
  // Genera clases.html en vez de clases/index.html: conserva las URLs de siempre.
  // Los estilos van dentro de cada página: GitHub Pages deja guardarla 10 minutos y, si
  // en ese rato se publica otra versión, un .css aparte ya no existe y se ve sin formato.
  build: { format: 'file', inlineStylesheets: 'always' },
  trailingSlash: 'never',
  // Habilita la precarga de páginas que usa src/layouts/Base.astro.
  prefetch: true,
  redirects: {
    '/bienvenido': '/',
    '/regimen-de-cursada': '/institucional#régimen-de-cursada',
    '/news/2013/04/07/Servidor-de-entregas/html': '/news/2013/04/07/Servidor-de-entregas.html',
  },
  integrations: [mdx()],
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'light-dark()' },
  },
});
