// La configuración de Vite: el entorno de los tests y la URL pública del sitio (que el plugin de SEO usa
// para las URLs absolutas). Al evaluar la config, Vite aún no vuelca los .env en process.env.
import { describe, it, expect, vi, afterEach } from 'vitest';

const loadConfig = async () => (await import('../vite.config.js')).default({ mode: 'test' });

// Sirve una ruta del servidor de desarrollo del plugin de SEO y devuelve lo que respondió
function serve(config, url, headers = {}) {
  const plugin = config.plugins.find(({ name }) => name === 'seo-pages');
  let middleware;
  plugin.configureServer({ middlewares: { use: (fn) => (middleware = fn) } });
  const res = { setHeader: vi.fn(), end: vi.fn() };
  middleware({ url, headers }, res, vi.fn());
  return res.end.mock.calls[0]?.[0];
}

describe('vite.config.js', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('runs the tests in happy-dom with the ElementInternals setup', async () => {
    const { test } = await loadConfig();

    expect(test.environment).toBe('happy-dom');
    expect(test.setupFiles).toEqual(['./test/setup/element-internals.js']);
  });

  it('takes the site URL from VITE_SITE_URL', async () => {
    vi.stubEnv('VITE_SITE_URL', 'https://ejemplo.dev');

    // Sin cabecera de host, el plugin usa la URL configurada
    expect(serve(await loadConfig(), '/robots.txt')).toContain('Sitemap: https://ejemplo.dev/sitemap.xml');
  });

  it('falls back to the local preview URL', async () => {
    vi.stubEnv('VITE_SITE_URL', '');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', '');

    expect(serve(await loadConfig(), '/robots.txt')).toContain('Sitemap: http://localhost:4173/sitemap.xml');
  });

  it('rejects a site URL that is not absolute, before anything builds a URL with it', async () => {
    vi.stubEnv('VITE_SITE_URL', 'ejemplo.dev');

    await expect(loadConfig()).rejects.toThrow(/URL absoluta/);
  });
});
