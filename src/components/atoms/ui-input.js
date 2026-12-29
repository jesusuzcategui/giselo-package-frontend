// src/components/atoms/ui-input.js
import { LitElement, html, css, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { baseStyles, controlStyles } from '../../styles/shared.js';
import { fieldProperties, fieldStyles, fieldMessages, describedBy, isInvalid, requiredMark, labelClass } from '../field.js';

// Campo de texto flat. Participa en formularios como un <input> nativo:
// envía su valor con `name`, respeta `required` y se limpia con form.reset().
// <ui-input label="Email" name="email" type="email" required help="Te escribiremos aquí"></ui-input>
// help / slot="help": ayuda bajo el campo · error: mensaje de error · hide-label: label solo para lectores de pantalla
export class UiInput extends LitElement {
  static formAssociated = true;

  // El foco que recibe <ui-input> (p. ej. al hacer clic en un <label for>) pasa al <input> interno
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    label: {},
    name: { reflect: true },
    type: {}, // text | email | password | number | search | tel | url
    value: {},
    placeholder: {},
    autocomplete: {},
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    ...fieldProperties,
  };

  static styles = [
    baseStyles,
    controlStyles,
    fieldStyles,
    css`
      :host {
        display: block;
      }
    `,
  ];

  #internals = this.attachInternals();
  #defaultValue = '';
  #defaultCaptured = false;
  #fieldsetDisabled = false; // lo impone un <fieldset disabled> ancestro

  constructor() {
    super();
    this.label = '';
    this.type = 'text';
    this.value = '';
    this.placeholder = '';
    this.required = false;
    this.disabled = false;
    this.invalid = false;
  }

  get form() {
    return this.#internals.form;
  }

  // Se sincroniza al leerla: un cambio de `value` por código no espera al render
  get validity() {
    this.#syncValidity();
    return this.#internals.validity;
  }

  get #input() {
    return this.renderRoot.querySelector('input');
  }

  // Estado efectivo: lo que puso el autor (atributo/propiedad) o un fieldset ancestro
  get #isDisabled() {
    return this.disabled || this.#fieldsetDisabled;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.#defaultCaptured) return;
    this.#defaultCaptured = true;
    this.#defaultValue = this.value; // valor al que vuelve con form.reset() (solo la primera conexión)
  }

  updated(changed) {
    if (changed.has('value')) {
      this.#internals.setFormValue(this.#text);
    }

    this.#syncValidity();
  }

  get #text() {
    return this.value == null ? '' : String(this.value);
  }

  // La validez la calcula el <input> nativo (required, type="email"...) y se comunica al formulario
  #syncValidity() {
    const input = this.#input;
    if (!input) return;
    if (input.value !== this.#text) input.value = this.#text; // el <input> aún no ha renderizado el valor
    this.#internals.setValidity(input.validity, input.validationMessage, input);
  }

  // Callbacks que el navegador llama en elementos asociados a formularios
  formResetCallback() {
    this.value = this.#defaultValue;
    this.error = ''; // el reset también limpia el estado de error
    this.invalid = false;
  }

  // El navegador lo llama cuando cambia el estado disabled por un <fieldset disabled> ancestro.
  // No se toca la propiedad `disabled` (es del autor): si no, al rehabilitar el fieldset se perdería.
  formDisabledCallback(disabled) {
    this.#fieldsetDisabled = disabled;
    this.toggleAttribute('data-form-disabled', disabled);
    this.requestUpdate();
  }

  // El estado restaurado puede ser null, un File o un FormData (no es un campo de texto)
  formStateRestoreCallback(state) {
    this.value = typeof state === 'string' ? state : '';
  }

  #onInput(event) {
    this.value = event.target.value; // el evento `input` nativo ya sale del Shadow DOM
  }

  #onChange() {
    // `change` no atraviesa el Shadow DOM: se vuelve a emitir desde el host
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  render() {
    return html`
      ${this.label
        ? html`<label class=${labelClass(this)} part="label" for="input">${this.label}${requiredMark(this.required)}</label>`
        : nothing}
      <input
        id="input"
        class="control"
        part="input"
        type=${this.type}
        .value=${live(this.value)}
        placeholder=${this.placeholder || nothing}
        autocomplete=${ifDefined(this.autocomplete)}
        aria-label=${this.label ? nothing : this.placeholder || nothing}
        aria-invalid=${isInvalid(this) ? 'true' : nothing}
        aria-describedby=${describedBy(this)}
        ?required=${this.required}
        ?disabled=${this.#isDisabled}
        @input=${this.#onInput}
        @change=${this.#onChange}
      />
      ${fieldMessages(this)}
    `;
  }
}

customElements.define('ui-input', UiInput);
