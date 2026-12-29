// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ContextEvent } from '@lit/context';
import { apiContext } from '../../src/services/api-context.js';
import { ApiService } from '../../src/services/api-service.js';
import '../../src/app-container.js';

async function mountAt(path) {
  window.history.replaceState({}, '', path);
  const el = document.createElement('app-container');
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const main = (el) => el.shadowRoot.querySelector('main');
const navItem = (el, label) =>
  [...el.shadowRoot.querySelectorAll('ui-navbar ui-navbar-item')].find((item) => item.textContent.trim() === label);
const menuLink = (el, label) => [...el.shadowRoot.querySelectorAll('.menu a')].find((a) => a.textContent === label);

// Espera a que el router (que carga algunas páginas bajo demanda) pinte la ruta
async function waitForPage(el, tag) {
  await vi.waitFor(() => expect(main(el).querySelector(tag)).not.toBeNull());
  return main(el).querySelector(tag);
}

describe('<app-container>', () => {
  beforeEach(() => {
    // Evita peticiones reales: <my-component> llama a api.get() al conectarse
    vi.spyOn(ApiService.prototype, 'get').mockResolvedValue({ ok: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = ''; // desconecta el router y sus listeners
  });

  describe('services', () => {
    it('provides an ApiService to its descendants', async () => {
      const el = await mountAt('/');
      const page = await waitForPage(el, 'home-page');

      let provided;
      page.dispatchEvent(new ContextEvent(apiContext, page, (value) => (provided = value)));

      expect(provided).toBeInstanceOf(ApiService);
    });

    it('lets nested components use the provided service', async () => {
      const el = await mountAt('/');
      const page = await waitForPage(el, 'home-page');
      await page.updateComplete;

      expect(page.shadowRoot.querySelector('my-component')).not.toBeNull();
      expect(ApiService.prototype.get).toHaveBeenCalledWith('/health', { signal: expect.anything() });
    });
  });

  describe('routing', () => {
    it.each([
      ['/', 'home-page'],
      ['/docs', 'docs-page'],
      ['/docs/', 'docs-page'],
      ['/docs/atomic-design', 'atomic-design-page'],
    ])('renders %s with <%s>', async (path, tag) => {
      const el = await mountAt(path);

      expect(await waitForPage(el, tag)).not.toBeNull();
    });

    it('renders a 404 for unknown routes', async () => {
      const el = await mountAt('/no-existe');

      await vi.waitFor(() => expect(main(el).querySelector('.not-found')).not.toBeNull());
      expect(main(el).textContent).toContain('Página no encontrada');
    });

    it('navigates without reloading when a link is clicked', async () => {
      const el = await mountAt('/');
      await waitForPage(el, 'home-page');

      const docs = navItem(el, 'Docs');
      await docs.updateComplete;
      docs.shadowRoot.querySelector('a').click();

      await waitForPage(el, 'docs-page');
      expect(window.location.pathname).toBe('/docs');
    });

    it('marks the current section in the navigation', async () => {
      const el = await mountAt('/docs/atomic-design');
      await waitForPage(el, 'atomic-design-page');

      expect(navItem(el, 'Docs').active).toBe(true);
      expect(navItem(el, 'Inicio').active).toBe(false);
      expect(menuLink(el, 'Docs').getAttribute('aria-current')).toBe('page');
    });

    it('updates the page title and description on every route', async () => {
      const el = await mountAt('/docs');
      await waitForPage(el, 'docs-page');
      expect(document.title).toBe('Documentación · html-practica');

      const docsHome = el.shadowRoot.querySelector('main docs-page');
      expect(docsHome).not.toBeNull();
      navItem(el, 'Inicio').shadowRoot.querySelector('a').click();
      await waitForPage(el, 'home-page');

      expect(document.title).toBe('html-practica · Sistema de diseño flat con Lit');
      expect(document.head.querySelector('meta[property="og:url"]').content).toBe(`${location.origin}/`);
    });

    it('uses a navbar with a drawer menu for mobile', async () => {
      const el = await mountAt('/');
      const navbar = el.shadowRoot.querySelector('ui-navbar');
      const drawer = el.shadowRoot.querySelector('ui-drawer');

      expect(navbar.drawer).toBe('app-menu');
      expect(drawer.id).toBe('app-menu');
      expect(menuLink(el, 'Inicio')).toBeDefined();
    });

    // applyMeta escribe el theme-color de Mocha; el del tema aplicado (p. ej. por el script de index.html) manda
    it('leaves the browser theme color on the background of the applied theme', async () => {
      document.head.innerHTML = '<meta name="theme-color" content="#1e1e2e">';
      document.documentElement.style.setProperty('--ui-background', '#eff1f5');

      await mountAt('/');
      await vi.waitFor(() => expect(document.head.querySelector('meta[name="theme-color"]').content).toBe('#eff1f5'));

      document.documentElement.style.removeProperty('--ui-background');
    });
  });
});
