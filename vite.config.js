import { defineConfig, loadEnv } from 'vite'
import { inlineCss } from './vite-plugins/inline-css.js'
import { seoPages } from './vite-plugins/seo-pages.js'
import { PAGES } from './src/seo/pages.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Al evaluar la config, Vite todavía no ha volcado los .env en process.env: se leen con loadEnv
  const env = loadEnv(mode, process.cwd(), '')

  // URL pública del sitio (las de Open Graph y el sitemap deben ser absolutas).
  // En Vercel se toma sola de VERCEL_PROJECT_PRODUCTION_URL; VITE_SITE_URL la fija a mano.
  const siteUrl =
    env.VITE_SITE_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    'http://localhost:4173'

  try {
    new URL(siteUrl)
  } catch {
    throw new Error(`La URL pública del sitio no es una URL absoluta válida: ${siteUrl}`)
  }

  return {
    plugins: [inlineCss(), seoPages({ pages: PAGES, siteUrl })],
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    test: {
      // Los tests de componentes necesitan DOM; los que no, lo declaran con su pragma
      environment: 'happy-dom',
      // Simula ElementInternals en happy-dom (formularios de ui-button, ui-input, ui-select)
      setupFiles: ['./test/setup/element-internals.js'],
    },
  }
})
