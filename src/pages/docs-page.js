// src/pages/docs-page.js
import { LitElement, html, css } from 'lit';
import { baseStyles } from '../styles/shared.js';
import '../components/atoms/ui-heading.js';
import '../components/atoms/ui-text.js';

const SECTIONS = [
  {
    href: '/docs/atomic-design',
    title: 'Atomic design',
    description: 'Tokens y catálogo del sistema de diseño: átomos y moléculas con todas sus variantes.',
  },
];

// Índice de la documentación (/docs)
export class DocsPage extends LitElement {
  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .intro {
        display: grid;
        gap: var(--ui-space-sm);
        margin-bottom: var(--ui-space-xl);
      }

      .sections {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
        gap: var(--ui-space-lg);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .card {
        display: grid;
        gap: var(--ui-space-sm);
        height: 100%;
        padding: var(--ui-space-xl);
        border: var(--ui-border-width) solid var(--ui-border);
        border-radius: var(--ui-radius);
        background-color: var(--ui-surface);
        color: inherit;
        text-decoration: none;
        transition: border-color var(--ui-transition);
      }

      .card:hover {
        border-color: var(--ui-primary-text);
      }

      .card:focus-visible {
        outline: var(--ui-focus-ring);
        outline-offset: 2px;
      }
    `,
  ];

  render() {
    return html`
      <div class="intro">
        <ui-heading level="1">Documentación</ui-heading>
        <ui-text variant="lead">Guías y referencia del proyecto.</ui-text>
      </div>

      <!-- role="list": sin marcadores, algunos lectores de pantalla dejan de anunciarla como lista -->
      <ul class="sections" role="list">
        ${SECTIONS.map(
          (section) => html`
            <li>
              <a class="card" href=${section.href}>
                <ui-heading level="2">${section.title}</ui-heading>
                <ui-text variant="muted">${section.description}</ui-text>
              </a>
            </li>
          `,
        )}
      </ul>
    `;
  }
}

customElements.define('docs-page', DocsPage);
