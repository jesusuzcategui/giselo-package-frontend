// Configuración de Vite de la página de documentación (GitHub Pages).
// La página importa el código fuente del paquete (../src), así que siempre documenta lo que hay en el repo.
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..');

// Se publica en https://jesusuzcategui.github.io/giselo-package-frontend/
export default defineConfig({
  root: here,
  base: '/giselo-package-frontend/',
  publicDir: join(here, 'public'),
  build: {
    outDir: join(here, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      // Dos páginas: inglés (por defecto, /) y español (/es.html)
      input: {
        index: join(here, 'index.html'),
        es: join(here, 'es.html'),
      },
    },
  },
  server: {
    // la página importa archivos de ../src, fuera de su root
    fs: { allow: [repo] },
  },
});
