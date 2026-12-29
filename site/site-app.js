// Página de presentación y documentación del paquete (GitHub Pages).
// Se pinta en el DOM ligero (sin shadow root) para que los ids de las secciones funcionen como anclas
// y el CSS de site.css pueda maquetar la página. Los componentes ui-* siguen con su propio shadow root.
// El idioma sale de <html lang>: inglés por defecto (index.html) y español en es.html.
import { LitElement, html, nothing } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import '../src/index.js';
import '../src/icons/index.js';
import { THEMES, getTheme, setTheme } from '../src/services/theme.js';
import { notify } from '../src/components/organisms/ui-notification.js';
import { apiRows } from './api.js';
import {
  AUTHOR,
  INSPIRATION_URL,
  INSTALL,
  INSTALL_LOCAL,
  INSTALL_NPM,
  INSTALL_PUBLIC,
  NPMRC,
  PEERS,
  REPO,
  REPO_URL,
  SITE_URL,
  SOCIALS,
} from './constants.js';
import { CATALOG as CATALOG_EN } from './catalog.en.js';
import { CATALOG as CATALOG_ES } from './catalog.es.js';
import { STRINGS as STRINGS_EN } from './strings.en.js';
import { STRINGS as STRINGS_ES } from './strings.es.js';

const CATALOGS = { en: CATALOG_EN, es: CATALOG_ES };
const STRINGS = { en: STRINGS_EN, es: STRINGS_ES };

const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

// Los textos propios con `código` entre acentos graves se pintan como <code> (el contenido es del paquete, no del usuario)
const inlineCode = (text) => unsafeHTML(text.replace(/`([^`]+)`/g, '<code>$1</code>'));

const COLOR_TOKENS = [
  '--ui-primary',
  '--ui-primary-text',
  '--ui-secondary',
  '--ui-success',
  '--ui-warning',
  '--ui-danger',
  '--ui-background',
  '--ui-surface',
  '--ui-muted',
  '--ui-border',
  '--ui-text',
  '--ui-text-muted',
];

const COUNTRIES = [
  { value: 've', label: 'Venezuela' },
  { value: 'ar', label: 'Argentina' },
  { value: 'mx', label: 'México' },
  { value: 'es', label: 'España' },
];

export class SiteApp extends LitElement {
  static properties = {
    _theme: { state: true },
  };

  #lang = 'en';

  constructor() {
    super();
    this._theme = getTheme();
  }

  // DOM ligero: los ids de las secciones son anclas del documento y el CSS de la página los maqueta
  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.#lang = document.documentElement.lang === 'es' ? 'es' : 'en';
  }

  // El ancla inicial (p. ej. #ui-button) no existe hasta que se pinta la página: se desplaza al terminar
  firstUpdated() {
    const id = location.hash.slice(1);
    if (id) this.querySelector(`#${CSS.escape(id)}`)?.scrollIntoView?.();
  }

  get #t() {
    return STRINGS[this.#lang];
  }

  get #catalog() {
    return CATALOGS[this.#lang];
  }

  get #count() {
    return this.#catalog.reduce((total, group) => total + group.components.length, 0);
  }

  #onThemeChange(event) {
    setTheme(event.target.value);
    this._theme = getTheme();
  }

  // Al elegir un enlace del menú móvil, se cierra el drawer
  #onMenuClick(event) {
    if (event.composedPath().some((node) => node.tagName === 'A')) {
      this.querySelector('#site-menu')?.hide();
    }
  }

  #codeBlock(block) {
    const { code } = this.#t;
    return html`
      <ui-code-block
        language=${block.language}
        copy-label=${code.copy}
        copied-label=${code.copied}
        code-label=${code.label}
        .code=${block.code}
      ></ui-code-block>
    `;
  }

  // Ejemplos que no pueden salir del texto del catálogo (necesitan propiedades, eventos o imágenes reales)
  #example(entry) {
    const { example, code, install } = this.#t;

    switch (entry.tag) {
      case 'ui-image':
        return html`
          <ui-image src=${asset('images/mountains.svg')} alt=${example.imageAlt} ratio="16:9" overlay="gradient">
            <ui-heading level="3">${example.imageTitle}</ui-heading>
            <span slot="caption">${example.imageCaption}</span>
          </ui-image>
        `;
      case 'ui-select':
        return html`
          <ui-select
            label=${example.selectLabel}
            name="pais"
            searchable
            placeholder=${example.selectPlaceholder}
            empty-text=${example.selectEmpty}
            .options=${COUNTRIES}
          ></ui-select>
        `;
      case 'ui-carousel':
        return html`
          <ui-carousel per-view="1" per-view-m="2" per-view-l="3" label=${example.carouselLabel}>
            ${[1, 2, 3, 4].map(
              (n) => html`
                <ui-card>
                  <ui-heading slot="header" level="3">${n}</ui-heading>
                  <ui-text>${example.carouselItem(n)}</ui-text>
                </ui-card>
              `,
            )}
          </ui-carousel>
        `;
      case 'ui-code-block':
        return html`
          <ui-code-block
            language="html"
            copy-label=${code.copy}
            copied-label=${code.copied}
            code-label=${code.label}
            .code=${install.usage}
          ></ui-code-block>
        `;
      case 'ui-notification':
        return html`
          <ui-button variant="primary" @click=${() => notify({ message: example.notifyMessage, status: 'success' })}>
            ${example.notifyButton}
          </ui-button>
        `;
      default:
        return unsafeHTML(entry.code ?? '');
    }
  }

  #hero() {
    const { hero, ids } = this.#t;

    return html`
      <section class="hero" id=${ids.home}>
        <ui-display size="xlarge" level="1">${hero.title}</ui-display>
        <ui-text variant="lead">${hero.lead(this.#count)}</ui-text>
        <ul class="badges" role="list">
          ${hero.badges(this.#count).map((badge) => html`<li>${badge}</li>`)}
        </ul>
        <div class="actions">
          <ui-button variant="primary" @click=${() => this.querySelector(`#${ids.components}`)?.scrollIntoView({ behavior: 'smooth' })}>
            ${hero.cta}
          </ui-button>
          <a class="link-button" href=${REPO_URL} target="_blank" rel="noopener noreferrer">
            <ui-icon name="external-link"></ui-icon> ${hero.repo}
          </a>
        </div>
        ${this.#codeBlock({ language: 'bash', code: INSTALL_NPM })}
        <ui-text variant="small">${hero.repoNoteBefore} <code>${INSTALL_PUBLIC}</code>${hero.repoNoteAfter}</ui-text>
        <p class="credit">
          ${hero.creditLead}
          <a href=${INSPIRATION_URL} target="_blank" rel="noopener noreferrer">UIKit 3</a>
          ${hero.creditTail}
        </p>
      </section>
    `;
  }

  #install() {
    const { install, ids } = this.#t;

    return html`
      <section class="section" id=${ids.install}>
        <ui-heading level="2">${install.title}</ui-heading>
        <ui-text variant="lead">${install.lead}</ui-text>

        <div class="doc">
          <ui-heading level="3">${install.step1}</ui-heading>
          <ui-text>${inlineCode(install.registryNote)}</ui-text>
          ${this.#codeBlock({ language: 'bash', code: NPMRC })}
        </div>

        <div class="doc">
          <ui-heading level="3">${install.step2}</ui-heading>
          ${this.#codeBlock({ language: 'bash', code: INSTALL_NPM })}
          ${this.#codeBlock({ language: 'bash', code: `${install.alternativesComment}\n${INSTALL_PUBLIC}\n${INSTALL}` })}
          ${this.#codeBlock({ language: 'bash', code: `${install.localComment}\n${INSTALL_LOCAL}` })}
        </div>

        <div class="doc">
          <ui-heading level="3">${install.step3}</ui-heading>
          <ui-text>${inlineCode(install.peersNote)}</ui-text>
          ${this.#codeBlock({ language: 'bash', code: PEERS })}
        </div>

        <div class="doc">
          <ui-heading level="3">${install.step4}</ui-heading>
          ${this.#codeBlock({ language: 'js', code: install.imports(this.#count) })}
          ${this.#codeBlock({ language: 'html', code: install.usage })}
          <ui-text variant="small">${inlineCode(install.bundlerNote)}</ui-text>
        </div>
      </section>
    `;
  }

  #component(entry) {
    const { components } = this.#t;
    const rows = apiRows(entry);
    const codes = entry.codes ?? [{ language: 'html', code: entry.code }];

    return html`
      <article class="component" id=${entry.tag}>
        <ui-heading level="4"><code>${entry.tag}</code></ui-heading>
        <ui-text>${entry.description}</ui-text>

        <div class="example">${this.#example(entry)}</div>
        ${codes.map((block) => this.#codeBlock(block))}

        ${rows.length
          ? html`
              <div class="table-wrap">
                <table class="api">
                  <caption>
                    ${components.apiCaption(entry.tag)}
                  </caption>
                  <thead>
                    <tr>
                      ${components.th.map((header) => html`<th scope="col">${header}</th>`)}
                    </tr>
                  </thead>
                  <tbody>
                    ${rows.map(
                      (row) => html`
                        <tr>
                          <th scope="row"><code>${row.name}</code></th>
                          <td>${row.type}</td>
                          <td><code>${row.default}</code></td>
                          <td>${row.values || '—'}</td>
                        </tr>
                      `,
                    )}
                  </tbody>
                </table>
              </div>
            `
          : nothing}

        <dl class="meta">
          ${this.#meta(components.slots, entry.slots)} ${this.#meta(components.events, entry.events)}
          ${this.#meta(components.methods, entry.methods)}
        </dl>

        ${entry.notes?.length
          ? html`
              <p class="notes-title">${components.notes}</p>
              <ul class="notes">
                ${entry.notes.map((note) => html`<li>${note}</li>`)}
              </ul>
            `
          : nothing}
      </article>
    `;
  }

  #meta(title, items) {
    if (!items?.length) return nothing;
    return html`
      <div>
        <dt>${title}</dt>
        <dd>
          <ul>
            ${items.map((item) => html`<li>${item}</li>`)}
          </ul>
        </dd>
      </div>
    `;
  }

  #components() {
    const { components, ids } = this.#t;

    return html`
      <section class="section" id=${ids.components}>
        <ui-heading level="2">${components.title}</ui-heading>
        <ui-text variant="lead">${components.lead(this.#count)}</ui-text>

        <nav class="group-nav" aria-label=${components.groupsLabel}>
          <ul role="list">
            ${this.#catalog.map((group) => html`<li><a href="#${group.id}">${group.title}</a></li>`)}
          </ul>
        </nav>

        ${this.#catalog.map(
          (group) => html`
            <section class="group" id=${group.id}>
              <ui-heading level="3">${group.title}</ui-heading>
              ${group.components.map((entry) => this.#component(entry))}
            </section>
          `,
        )}
      </section>
    `;
  }

  #themes() {
    const { themes, example, ids } = this.#t;

    return html`
      <section class="section" id=${ids.themes}>
        <ui-heading level="2">${themes.title}</ui-heading>
        <ui-text variant="lead">${inlineCode(themes.lead)}</ui-text>

        <div class="theme-picker">
          <ui-select
            label=${themes.pickerLabel}
            placeholder=${example.selectPlaceholder}
            empty-text=${example.selectEmpty}
            .options=${THEMES.map((theme) => ({ value: theme.id, label: theme.label }))}
            .value=${this._theme}
            @change=${this.#onThemeChange}
          ></ui-select>
        </div>

        <ul class="swatches" role="list">
          ${COLOR_TOKENS.map(
            (token) => html`
              <li><span class="swatch" style="background-color: var(${token})"></span><code>${token}</code></li>
            `,
          )}
        </ul>

        <div class="doc">
          <ui-heading level="3">${themes.changeTitle}</ui-heading>
          ${this.#codeBlock({ language: 'js', code: themes.js })}
          ${this.#codeBlock({ language: 'html', code: themes.html })}
        </div>
      </section>
    `;
  }

  #docs() {
    const { docs, ids } = this.#t;

    return html`
      <section class="section" id=${ids.docs}>
        <ui-heading level="2">${docs.title}</ui-heading>
        <ui-text variant="lead">${docs.lead}</ui-text>
        ${docs.blocks.map(
          (block) => html`
            <div class="doc">
              <ui-heading level="3">${block.title}</ui-heading>
              <ui-text>${block.text}</ui-text>
              ${this.#codeBlock(block)}
            </div>
          `,
        )}
      </section>
    `;
  }

  #footer() {
    const { footer } = this.#t;

    return html`
      <footer class="footer">
        <ui-container>
          <p>
            ${footer.author}: <a href=${AUTHOR.url} target="_blank" rel="noopener noreferrer">${AUTHOR.name}</a>
          </p>
          <ul class="socials" role="list">
            ${SOCIALS.map(
              (social) => html`
                <li><a href=${social.url} target="_blank" rel="noopener noreferrer">${social.name}</a></li>
              `,
            )}
          </ul>
          <p>
            ${footer.repository}: <a href=${REPO_URL} target="_blank" rel="noopener noreferrer">github.com/${REPO}</a> ·
            ${footer.page}: <a href=${SITE_URL}>${SITE_URL}</a>
          </p>
          <p>
            ${footer.creditLead}
            <a href=${INSPIRATION_URL} target="_blank" rel="noopener noreferrer">UIKit 3</a>
            ${footer.creditTail}
          </p>
          <p>${footer.icons}</p>
          <p>${footer.license}: <a href=${`${REPO_URL}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">MIT</a></p>
        </ui-container>
      </footer>
    `;
  }

  render() {
    const { ids, nav, other, skip } = this.#t;

    return html`
      <a class="skip" href="#${ids.components}">${skip}</a>

      <ui-navbar label=${nav.menu} drawer="site-menu" sticky>
        <a slot="logo" class="logo" href="#${ids.home}">Giselo Package Frontend</a>
        <ui-navbar-item slot="left" href="#${ids.components}">${nav.components}</ui-navbar-item>
        <ui-navbar-item slot="left" href="#${ids.themes}">${nav.themes}</ui-navbar-item>
        <ui-navbar-item slot="left" href="#${ids.docs}">${nav.docs}</ui-navbar-item>
        <a slot="right" class="nav-link" href=${REPO_URL} target="_blank" rel="noopener noreferrer">${nav.repository}</a>
        <a slot="right" class="nav-link" href=${other.href} lang=${other.lang} hreflang=${other.lang}>${other.label}</a>
      </ui-navbar>

      <ui-drawer id="site-menu" label=${nav.menu} overlay @click=${this.#onMenuClick}>
        <nav aria-label=${nav.menu}>
          <ul class="menu">
            <li><a href="#${ids.home}">${nav.home}</a></li>
            <li><a href="#${ids.install}">${nav.install}</a></li>
            <li><a href="#${ids.components}">${nav.components}</a></li>
            <li><a href="#${ids.themes}">${nav.themes}</a></li>
            <li><a href="#${ids.docs}">${nav.docs}</a></li>
            <li><a href=${REPO_URL} target="_blank" rel="noopener noreferrer">${nav.repository}</a></li>
            <li><a href=${other.href} lang=${other.lang} hreflang=${other.lang}>${other.label}</a></li>
          </ul>
        </nav>
      </ui-drawer>

      <main>
        <ui-container>${this.#hero()} ${this.#install()} ${this.#components()} ${this.#themes()} ${this.#docs()}</ui-container>
      </main>

      ${this.#footer()}
    `;
  }
}

customElements.define('site-app', SiteApp);
