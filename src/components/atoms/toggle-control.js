// src/components/atoms/toggle-control.js
import { LitElement, html, css, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { baseStyles } from '../../styles/shared.js';
import { fieldProperties, fieldStyles, fieldMessages, describedBy, isInvalid, requiredMark } from '../field.js';

// Estilos comunes de los controles on/off (checkbox y switch)
export const toggleStyles = css`
  :host {
    /* Sangría de la ayuda/error: el ancho del indicador + la separación, para alinearlos con el texto */
    --_indent: calc(16px + var(--ui-space-sm));

    display: inline-block;
    vertical-align: middle;
  }

  .help,
  .error {
    padding-left: var(--_indent);
  }

  :host([error]:not([error=''])) .indicator {
    border-color: var(--ui-danger);
  }

  label {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: var(--ui-space-sm);
    color: var(--ui-text);
    cursor: pointer;
  }

  /* El <input> nativo sigue ahí (teclado, foco, accesibilidad) pero invisible: se ve el indicador */
  .native {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    opacity: 0;
    pointer-events: none;
  }

  .indicator {
    flex: none;
    border: var(--ui-border-width) solid var(--ui-border-strong);
    border-radius: var(--ui-radius);
    background-color: transparent;
    transition:
      background-color var(--ui-transition),
      border-color var(--ui-transition);
  }

  label:hover .indicator {
    border-color: var(--ui-text-muted);
  }

  .native:focus-visible + .indicator {
    outline: var(--ui-focus-ring);
    outline-offset: 2px;
  }

  .native:checked + .indicator {
    border-color: var(--ui-primary-text);
    background-color: var(--ui-primary-text);
  }

  /* Deshabilitado por el atributo o por un <fieldset disabled> ancestro */
  :host(:is([disabled], [data-form-disabled])) label {
    color: var(--ui-text-subtle);
    cursor: not-allowed;
  }

  :host(:is([disabled], [data-form-disabled])) .indicator,
  :host(:is([disabled], [data-form-disabled])) .native:checked + .indicator {
    border-color: var(--ui-border);
    background-color: var(--ui-muted);
  }
`;

// Base de los controles on/off: se comportan como un <input type="checkbox"> dentro de un formulario.
// Las subclases solo dibujan su indicador (renderIndicator) y, si quieren, cambian el rol (inputRole).
export class ToggleControl extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    checked: { type: Boolean },
    value: {},
    name: { reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    ...fieldProperties,
  };

  static styles = [baseStyles, fieldStyles, toggleStyles];

  #internals = this.attachInternals();
  #defaultChecked = null; // valor al que vuelve con form.reset() (se fija en la primera conexión)
  #fieldsetDisabled = false; // lo impone un <fieldset disabled> ancestro

  constructor() {
    super();
    this.checked = false;
    this.value = 'on'; // lo mismo que envía un checkbox nativo sin value
    this.required = false;
    this.disabled = false;
  }

  get form() {
    return this.#internals.form;
  }

  get validity() {
    return this.#internals.validity;
  }

  get nativeInput() {
    return this.renderRoot.querySelector('.native');
  }

  // Estado efectivo: lo que puso el autor (atributo/propiedad) o un fieldset ancestro
  get #isDisabled() {
    return this.disabled || this.#fieldsetDisabled;
  }

  connectedCallback() {
    super.connectedCallback();
    this.#defaultChecked ??= this.checked; // solo la primera vez: reconectar no cambia el valor por defecto
  }

  updated() {
    this.#syncForm();
  }

  // Comunica al formulario el valor y la validez, sin esperar al render
  #syncForm() {
    // Como un checkbox nativo: solo se envía si está marcado
    this.#internals.setFormValue(this.checked ? this.value : null);

    const input = this.nativeInput;
    if (input) this.#internals.setValidity(input.validity, input.validationMessage, input);
  }

  formResetCallback() {
    this.checked = this.#defaultChecked ?? false;
  }

  // El navegador lo llama cuando cambia el estado disabled por un <fieldset disabled> ancestro.
  // No se toca la propiedad `disabled` (es del autor): si no, al rehabilitar el fieldset se perdería.
  formDisabledCallback(disabled) {
    this.#fieldsetDisabled = disabled;
    this.toggleAttribute('data-form-disabled', disabled);
    this.requestUpdate();
  }

  formStateRestoreCallback(state) {
    this.checked = state === this.value;
  }

  // `input` sale del Shadow DOM antes que `change`: quien lo escuche debe ver ya el estado nuevo
  #onInput(event) {
    this.checked = event.target.checked;
    this.#syncForm();
  }

  #onChange(event) {
    this.checked = event.target.checked;
    this.#syncForm();
    // `change` no atraviesa el Shadow DOM: se vuelve a emitir desde el host
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // Puntos de extensión para las subclases
  inputRole() {
    return nothing;
  }

  renderIndicator() {
    return nothing;
  }

  render() {
    return html`
      <label part="label">
        <input
          class="native"
          type="checkbox"
          role=${this.inputRole()}
          .checked=${live(this.checked)}
          ?required=${this.required}
          ?disabled=${this.#isDisabled}
          aria-invalid=${isInvalid(this) ? 'true' : nothing}
          aria-describedby=${describedBy(this)}
          @input=${this.#onInput}
          @change=${this.#onChange}
        />
        ${this.renderIndicator()}
        <span class="text" part="text"><slot></slot>${requiredMark(this.required)}</span>
      </label>
      ${fieldMessages(this)}
    `;
  }
}
