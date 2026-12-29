// src/components/molecules/ui-code-block.js
// Bloque de código con botón de copiar, para documentación y ejemplos de uso.
//
// El código se muestra como texto (nunca se interpreta como HTML) y puede venir de dos sitios:
//   <ui-code-block language="html" .code=${'<ui-button>Guardar</ui-button>'}></ui-code-block>
//   <ui-code-block language="html">&lt;ui-button&gt;Guardar&lt;/ui-button&gt;</ui-code-block>
// En el segundo caso el texto va dentro de la etiqueta: no hay slot, así que no se pinta dos veces.
//
// language:    etiqueta de la cabecera (html, js, bash…). Opcional.
// copy-label / copied-label: textos del botón. Por defecto: "Copiar" / "Copiado".
// code-label:  nombre accesible del bloque de código. Por defecto: "Código".
// Evento ui-copy (detail.code): se emite tras copiar; el botón pasa a "Copiado" 2 s.
import { LitElement, html, css, nothing } from 'lit';
import { baseStyles } from '../../styles/shared.js';
import { Check, Copy } from '../../icons/lucide.js';
import '../atoms/ui-icon.js';
import '../atoms/ui-button.js';

const RESET_MS = 2000;

export class UiCodeBlock extends LitElement {
  static properties = {
    code: {},
    language: { reflect: true },
    copyLabel: { attribute: 'copy-label' },
    copiedLabel: { attribute: 'copied-label' },
    codeLabel: { attribute: 'code-label' },
    _copied: { state: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .block {
        border: var(--ui-border-width) solid var(--ui-border);
        border-radius: var(--ui-radius);
        background-color: var(--ui-surface);
      }

      .header {
        display: flex;
        align-items: center;
        gap: var(--ui-space-sm);
        padding: var(--ui-space-xs) var(--ui-space-sm);
        border-bottom: var(--ui-border-width) solid var(--ui-border);
        background-color: var(--ui-muted);
      }

      .language {
        color: var(--ui-text-muted);
        font-family: var(--ui-font-mono);
        font-size: var(--ui-font-size-sm);
        text-transform: uppercase;
      }

      .copy {
        margin-left: auto;
      }

      pre {
        margin: 0;
        padding: var(--ui-space-md);
        overflow: auto;
        color: var(--ui-text);
        font-family: var(--ui-font-mono);
        font-size: var(--ui-font-size-sm);
        line-height: var(--ui-line-height);
        tab-size: 2;
      }

      pre:focus-visible {
        outline: var(--ui-focus-ring);
        outline-offset: -2px;
      }

      code {
        font: inherit;
      }

      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];

  #timer = null;

  constructor() {
    super();
    this.code = '';
    this.language = '';
    this.copyLabel = 'Copiar';
    this.copiedLabel = 'Copiado';
    this.codeLabel = 'Código';
    this._copied = false;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.#timer);
  }

  // La propiedad `code` manda; si está vacía, se usa el texto que haya dentro de la etiqueta
  get #text() {
    return (this.code || this.textContent || '').trim();
  }

  // Sin API de portapapeles (contexto no seguro, navegador antiguo): textarea + execCommand
  #copyFallback(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const copied = document.execCommand?.('copy');
    area.remove();
    if (!copied) throw new Error('execCommand("copy") no copió nada');
  }

  async #copy() {
    const text = this.#text;

    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else this.#copyFallback(text);
    } catch (error) {
      // Sin permiso o sin portapapeles: no se dice "Copiado"
      console.warn('<ui-code-block>: no se pudo copiar el código', error);
      return;
    }

    this._copied = true;
    this.dispatchEvent(new CustomEvent('ui-copy', { detail: { code: text }, bubbles: true, composed: true }));

    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => {
      this._copied = false;
    }, RESET_MS);
  }

  render() {
    return html`
      <div class="block" part="block">
        <div class="header" part="header">
          ${this.language ? html`<span class="language" part="language">${this.language}</span>` : nothing}
          <ui-button
            class="copy"
            part="copy"
            variant="text"
            size="small"
            text-case="none"
            label=${this._copied ? this.copiedLabel : this.copyLabel}
            @click=${this.#copy}
          >
            <ui-icon .icon=${this._copied ? Check : Copy}></ui-icon>
            ${this._copied ? this.copiedLabel : this.copyLabel}
          </ui-button>
          <span class="visually-hidden" role="status" aria-live="polite">${this._copied ? this.copiedLabel : nothing}</span>
        </div>
        <pre part="code" tabindex="0" aria-label=${this.language ? `${this.codeLabel} ${this.language}` : this.codeLabel}><code>${this.#text}</code></pre>
      </div>
    `;
  }
}

customElements.define('ui-code-block', UiCodeBlock);
