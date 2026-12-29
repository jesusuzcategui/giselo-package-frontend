// src/app-container.js
import { LitElement, html, css } from 'lit';
import { ContextProvider } from '@lit/context';
import { Router } from '@lit-labs/router';
import { apiContext } from './services/api-context.js';
import { ApiService } from './services/api-service.js';
import { baseStyles } from './styles/shared.js';
import { metaFor } from './seo/pages.js';
import { buildMetaTags, applyMeta } from './seo/meta.js';
import { syncThemeColor } from './services/theme.js';
import './components/atoms/ui-heading.js';
import './components/atoms/ui-text.js';
import './components/layout/ui-container.js';
import './components/organisms/ui-navbar.js';
import './components/organisms/ui-drawer.js';
import './pages/home-page.js';

const NAV_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/docs', label: 'Docs' },
];

// Carga una página bajo demanda: su código solo se descarga al visitar la ruta
const lazy = (load) => async () => {
  try {
    await load();
    return true;
  } catch (error) {
    // Si el chunk no se pudo descargar, no se entra en la ruta (se queda en la actual) y no se calla
    console.error('No se pudo cargar la página:', error);
    return false;
  }
};

// Shell de la aplicación: provee los servicios, la navegación y el router
export class AppContainer extends LitElement {
  // Provee el ApiService a todos los componentes que estén dentro de <app-container>
  #apiProvider = new ContextProvider(this, { context: apiContext, initialValue: new ApiService() });

  // `{/}?` acepta la ruta con o sin barra final: /docs y /docs/
  #router = new Router(
    this,
    [
      { path: '/', render: () => html`<home-page></home-page>` },
      {
        path: '/docs{/}?',
        enter: lazy(() => import('./pages/docs-page.js')),
        render: () => html`<docs-page></docs-page>`,
      },
      {
        path: '/docs/atomic-design{/}?',
        enter: lazy(() => import('./pages/atomic-design-page.js')),
        render: () => html`<atomic-design-page></atomic-design-page>`,
      },
    ],
    {
      fallback: {
        render: () => html`
          <div class="not-found">
            <ui-heading level="1">404</ui-heading>
            <ui-text variant="muted">Página no encontrada.</ui-text>
            <a href="/">Volver al inicio</a>
          </div>
        `,
      },
    },
  );

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        min-height: 100vh;
      }

      .menu {
        display: grid;
        margin: var(--ui-space-lg) 0 0;
        padding: 0;
        list-style: none;
      }

      .menu a {
        display: block;
        padding: var(--ui-space-sm) 0;
        color: var(--ui-text-muted);
        text-decoration: none;
        text-transform: uppercase;
        font-size: var(--ui-font-size-sm);
      }

      .menu a:hover {
        color: var(--ui-text);
      }

      .menu a[aria-current='page'] {
        color: var(--ui-primary-text);
      }

      a:focus-visible {
        outline: var(--ui-focus-ring);
        outline-offset: 2px;
      }

      main {
        padding-block: var(--ui-space-xl);
      }

      .not-found {
        display: grid;
        gap: var(--ui-space-sm);
      }

      .not-found a {
        color: var(--ui-primary-text);
      }
    `,
  ];

  // Un enlace está activo si es la ruta actual o una subruta (/docs activo en /docs/atomic-design)
  #isActive(href) {
    const path = window.location.pathname;
    return href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);
  }

  #metaPath = null;

  // Al cambiar de ruta, actualiza título, description, canonical y Open Graph
  // (el HTML de cada ruta ya los trae del build; esto cubre la navegación dentro de la app)
  updated() {
    const path = window.location.pathname;
    if (path === this.#metaPath) return;
    this.#metaPath = path;
    const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
    applyMeta(buildMetaTags(metaFor(path), { siteUrl }));
    // El theme-color que acaba de escribir applyMeta es el de Mocha: lo sustituye el fondo del tema aplicado
    syncThemeColor();
  }

  // Al elegir un enlace del menú móvil, se cierra el drawer (el router ya navegó)
  #onMenuClick(event) {
    if (event.composedPath().some((node) => node.tagName === 'A')) {
      this.renderRoot.querySelector('#app-menu')?.hide();
    }
  }

  render() {
    return html`
      <ui-navbar label="Principal" drawer="app-menu" sticky>
        <a slot="logo" href="/">html-practica</a>
        ${NAV_LINKS.map(
          (link) => html`
            <ui-navbar-item slot="right" href=${link.href} ?active=${this.#isActive(link.href)}>${link.label}</ui-navbar-item>
          `,
        )}
      </ui-navbar>
      <ui-drawer id="app-menu" label="Menú" flip overlay @click=${this.#onMenuClick}>
        <nav aria-label="Menú">
          <ul class="menu">
            ${NAV_LINKS.map(
              (link) => html`
                <li><a href=${link.href} aria-current=${this.#isActive(link.href) ? 'page' : 'false'}>${link.label}</a></li>
              `,
            )}
          </ul>
        </nav>
      </ui-drawer>
      <main><ui-container>${this.#router.outlet()}</ui-container></main>
    `;
  }
}

customElements.define('app-container', AppContainer);
