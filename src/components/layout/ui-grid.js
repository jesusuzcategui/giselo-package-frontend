import { LitElement, html, css, unsafeCSS } from 'lit';
import { BREAKPOINTS, responsiveCss } from '../../styles/breakpoints.js';

export { BREAKPOINTS };
export const MAX_COLUMNS = 6; // atajo `columns` (hijos iguales), como uk-child-width-1-6
export const TOTAL_SPANS = 12; // sistema de 12 columnas para `span`

const range = (n) => Array.from({ length: n }, (_, i) => i + 1);

// Reglas de un breakpoint: plantilla por `columns` y ancho de cada hijo por `span`.
// Todas las reglas de hijos tienen la misma especificidad: gana el breakpoint mayor.
function breakpointRules(attr) {
  const columns = range(MAX_COLUMNS)
    .map((n) => `:host([columns${attr}='${n}']) { grid-template-columns: repeat(${n}, minmax(0, 1fr)); }`)
    .join('\n');
  const spans = range(TOTAL_SPANS)
    .map((n) => `:host ::slotted([span${attr}='${n}']) { grid-column: span ${n}; }`)
    .join('\n');
  return `${columns}\n${spans}`;
}

const responsiveRules = responsiveCss(breakpointRules);

// El atajo columns* solo cuenta con valores válidos (1…6): uno mal escrito (columns="7") no lo activa
const anyColumns = BREAKPOINTS.flatMap(([suffix]) =>
  range(MAX_COLUMNS).map((n) => `[columns${suffix ? `-${suffix}` : ''}='${n}']`),
).join(', ');

// Grilla responsiva de 12 columnas.
//
// Atajo (hijos iguales):  <ui-grid columns="1" columns-m="2" columns-l="4">…</ui-grid>
// Control fino (de 12):   <ui-grid><div span="12" span-m="8">…</div><div span="12" span-m="4">…</div></ui-grid>
// gap: small (15px) | medium (30px, por defecto) | large (40px) | collapse (0)
export class UiGrid extends LitElement {
  static properties = {
    gap: { reflect: true },
  };

  static styles = css`
    :host {
      --_gap: var(--ui-gutter);

      display: grid;
      grid-template-columns: repeat(${TOTAL_SPANS}, minmax(0, 1fr));
      gap: var(--_gap);
    }

    :host([hidden]) {
      display: none;
    }

    :host([gap='small']) {
      --_gap: var(--ui-gutter-sm);
    }

    :host([gap='large']) {
      --_gap: var(--ui-gutter-lg);
    }

    :host([gap='collapse']) {
      --_gap: 0;
    }

    /* Sin span, un hijo ocupa toda la fila */
    ::slotted(*) {
      min-width: 0;
      grid-column: span ${TOTAL_SPANS};
    }

    /* Con el atajo columns*, la plantilla base es 1 columna y cada hijo ocupa una celda */
    :host(:is(${unsafeCSS(anyColumns)})) {
      grid-template-columns: minmax(0, 1fr);
    }

    ${unsafeCSS(responsiveRules)}

    /* Con el atajo, cada hijo ocupa una celda (el span no aplica). Va al final porque tiene la misma
       especificidad que las reglas de span y, si no, combinarlos rompería la plantilla */
    :host(:is(${unsafeCSS(anyColumns)})) ::slotted(*) {
      grid-column: auto;
    }
  `;

  constructor() {
    super();
    this.gap = 'medium';
  }

  render() {
    return html`<slot></slot>`;
  }
}

customElements.define('ui-grid', UiGrid);
