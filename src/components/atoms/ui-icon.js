// src/components/atoms/ui-icon.js
import { LitElement, html, css, nothing } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { getIcon } from '../../icons/registry.js';
import { escape } from '../../utils/escape.js';
import { jsonAttribute } from '../../utils/json-attribute.js';

// Solo las formas y atributos de geometría que usan los iconos de Lucide. El icono puede llegar como
// atributo JSON (Astro u otro origen): sin esta lista, [["image",{"href":"x","onerror":"…"}]]
// ejecutaría código. Lo que no está aquí se descarta.
const ALLOWED_TAGS = new Set(['path', 'circle', 'ellipse', 'line', 'polygon', 'polyline', 'rect']);
const ALLOWED_ATTRIBUTES = new Set([
  'd', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'points',
  'fill', 'fill-rule', 'clip-rule', 'opacity', 'fill-opacity', 'stroke-opacity',
]);

// Convierte un icono de Lucide ([[etiqueta, atributos], …]) en el contenido de un <svg>
export function iconMarkup(node) {
  return node
    .filter(([tag]) => ALLOWED_TAGS.has(tag))
    .map(([tag, attrs]) => {
      const attributes = Object.entries(attrs ?? {})
        .filter(([name]) => ALLOWED_ATTRIBUTES.has(name))
        .map(([name, value]) => `${name}="${escape(value)}"`)
        .join(' ');
      return attributes ? `<${tag} ${attributes}></${tag}>` : `<${tag}></${tag}>`;
    })
    .join('');
}

// Icono de Lucide con trazo fino y fijo (no engorda al agrandarlo) y puntas rectas.
//
// <ui-icon name="search"></ui-icon>                 → por nombre (registrado en src/icons/index.js)
// <ui-icon .icon=${Search} size="24"></ui-icon>     → importado directamente de 'lucide'
// <ui-icon icon='[["path",{"d":"M18 6 6 18"}]]'></ui-icon> → el mismo icono como atributo JSON (Astro y otros)
// <ui-icon name="trash-2" label="Eliminar"></ui-icon> → con label es una imagen accesible; sin él, decorativo
//
// Color: hereda el del texto (currentColor). Tamaño: --ui-icon-size (20px) o el atributo size (px).
// Grosor: --ui-icon-stroke (1px).
export class UiIcon extends LitElement {
  static properties = {
    name: { reflect: true },
    // Propiedad (nodo de Lucide) o atributo con el mismo JSON
    // (null, y no undefined: el valor por defecto del conversor solo se aplica si no se pasa nada)
    icon: { converter: jsonAttribute({ name: 'ui-icon', fallback: null }) },
    size: { type: Number },
    label: {},
  };

  static styles = css`
    :host {
      display: inline-flex;
      flex: none;
      width: var(--ui-icon-size);
      height: var(--ui-icon-size);
      line-height: 0;
      vertical-align: middle;
    }

    :host([hidden]) {
      display: none;
    }

    svg {
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    /* Trazo fijo en píxeles de pantalla, sin importar el tamaño del icono */
    svg * {
      stroke-width: var(--ui-icon-stroke);
      vector-effect: non-scaling-stroke;
    }
  `;

  get #node() {
    return this.icon ?? getIcon(this.name);
  }

  // El tamaño se aplica al host (no a una variable CSS): así no lo hereda un <ui-icon> anidado
  updated(changed) {
    if (!changed.has('size')) return;
    const size = this.size > 0 ? `${this.size}px` : '';
    this.style.width = size;
    this.style.height = size;
  }

  render() {
    const node = this.#node;
    if (!Array.isArray(node)) return nothing;

    return html`
      <svg
        part="svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-linecap="square"
        stroke-linejoin="miter"
        role=${this.label ? 'img' : nothing}
        aria-label=${this.label || nothing}
        aria-hidden=${this.label ? nothing : 'true'}
        focusable="false"
      >
        ${unsafeSVG(iconMarkup(node))}
      </svg>
    `;
  }
}

customElements.define('ui-icon', UiIcon);
