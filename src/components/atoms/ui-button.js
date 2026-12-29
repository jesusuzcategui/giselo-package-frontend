// src/components/atoms/ui-button.js
import { LitElement, html, css, nothing } from 'lit';
import { baseStyles } from '../../styles/shared.js';

// Botón flat. Participa en formularios como un <button> nativo (submit / reset).
// <ui-button variant="primary" type="submit">Guardar</ui-button>
// variant:   default | primary | secondary | danger | text
// size:      small | default | large
// text-case: upper (por defecto) | none | lower | capitalize
// type:      button (por defecto) | submit | reset
// name/value: lo que aporta al formulario el botón submit que envía (como un <button> nativo)
// label:     nombre accesible; obligatorio si el botón solo tiene un icono
// data-ui-toggle="id": abre/cierra el modal o drawer con ese id (se anuncia como que abre un diálogo)
export class UiButton extends LitElement {
  static formAssociated = true;

  // El foco que recibe <ui-button> pasa al <button> interno
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    variant: { reflect: true },
    size: { reflect: true },
    textCase: { attribute: 'text-case', reflect: true },
    type: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    name: { reflect: true },
    value: { reflect: true },
    label: {},
  };

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
        vertical-align: middle;
      }

      .button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--ui-space-sm);
        width: 100%;
        min-height: var(--ui-control-height);
        margin: 0;
        padding: 0 30px;
        border: var(--ui-border-width) solid var(--ui-border);
        border-radius: var(--ui-radius);
        background-color: transparent;
        color: var(--ui-text);
        font: inherit;
        font-size: var(--ui-font-size-sm);
        line-height: 1;
        text-transform: uppercase;
        cursor: pointer;
        transition:
          background-color var(--ui-transition),
          border-color var(--ui-transition),
          color var(--ui-transition),
          transform var(--ui-transition);
      }

      .button:hover {
        border-color: var(--ui-border-strong);
      }

      /* Al presionar baja 1px: confirma el clic sin mover el diseño */
      .button:active:not(:disabled) {
        transform: translateY(1px);
      }

      .button:focus-visible {
        outline: var(--ui-focus-ring);
        outline-offset: 2px;
      }

      /* Variantes de color: cada una define su relleno, el texto encima y el hover (con contraste en todo tema) */
      :host([variant='primary']) {
        --_color: var(--ui-primary);
        --_on: var(--ui-on-primary);
        --_hover: var(--ui-primary-hover);
      }

      :host([variant='secondary']) {
        --_color: var(--ui-secondary);
        --_on: var(--ui-on-secondary);
        --_hover: var(--ui-secondary-hover);
      }

      :host([variant='danger']) {
        --_color: var(--ui-danger);
        --_on: var(--ui-on-danger);
        --_hover: var(--ui-danger-hover);
      }

      :host(:is([variant='primary'], [variant='secondary'], [variant='danger'])) .button {
        border-color: transparent;
        background-color: var(--_color);
        color: var(--_on);
      }

      :host(:is([variant='primary'], [variant='secondary'], [variant='danger'])) .button:hover {
        background-color: var(--_hover);
      }

      :host([variant='text']) .button {
        min-height: auto;
        padding: 0;
        border: none;
        background: none;
        color: var(--ui-text-muted);
      }

      :host([variant='text']) .button:hover {
        color: var(--ui-text);
        text-decoration: underline;
        text-underline-offset: 4px;
      }

      /* Tamaños */
      :host([size='small']) .button {
        min-height: var(--ui-control-height-sm);
        padding: 0 15px;
      }

      :host([size='large']) .button {
        min-height: var(--ui-control-height-lg);
        padding: 0 40px;
        font-size: var(--ui-font-size-lg);
      }

      /* Mayúsculas configurables */
      :host([text-case='none']) .button {
        text-transform: none;
      }

      :host([text-case='lower']) .button {
        text-transform: lowercase;
      }

      :host([text-case='capitalize']) .button {
        text-transform: capitalize;
      }

      /* Deshabilitado (por el atributo o por un <fieldset disabled> ancestro): va al final para ganar a las variantes */
      :host(:is([disabled], [data-form-disabled])) .button,
      :host(:is([disabled], [data-form-disabled])) .button:hover {
        border-color: var(--ui-border);
        background-color: transparent;
        color: var(--ui-text-subtle);
        text-decoration: none;
        cursor: not-allowed;
      }
    `,
  ];

  #internals = this.attachInternals();
  #fieldsetDisabled = false; // lo impone un <fieldset disabled> ancestro

  constructor() {
    super();
    this.variant = 'default';
    this.size = 'default';
    this.textCase = 'upper';
    this.type = 'button';
    this.disabled = false;
  }

  // Estado efectivo: lo que puso el autor (atributo/propiedad) o un fieldset ancestro
  get #isDisabled() {
    return this.disabled || this.#fieldsetDisabled;
  }

  // El navegador lo llama cuando cambia el estado disabled por un <fieldset disabled> ancestro.
  // No se toca la propiedad `disabled` (es del autor): si no, al rehabilitar el fieldset se perdería.
  formDisabledCallback(disabled) {
    this.#fieldsetDisabled = disabled;
    this.toggleAttribute('data-form-disabled', disabled);
    this.requestUpdate();
  }

  #onClick() {
    const { form } = this.#internals;
    if (!form) return;

    // Con el botón como remitente, el formulario envía su name/value (como con un <button> nativo)
    if (this.type === 'submit') form.requestSubmit(this);
    if (this.type === 'reset') form.reset();
  }

  render() {
    return html`
      <button
        class="button"
        part="button"
        type="button"
        aria-label=${this.label || nothing}
        aria-haspopup=${this.hasAttribute('data-ui-toggle') ? 'dialog' : nothing}
        ?disabled=${this.#isDisabled}
        @click=${this.#onClick}
      >
        <slot></slot>
      </button>
    `;
  }
}

customElements.define('ui-button', UiButton);
