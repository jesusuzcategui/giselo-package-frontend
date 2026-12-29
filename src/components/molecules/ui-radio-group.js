// src/components/molecules/ui-radio-group.js
import { LitElement, html, css, nothing } from 'lit';
import { baseStyles, controlStyles } from '../../styles/shared.js';
import { fieldProperties, fieldStyles, fieldMessages, describedBy, isInvalid, requiredMark, labelClass } from '../field.js';
import '../atoms/ui-radio.js';

const ARROW_STEPS = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

// Grupo de radios: solo uno marcado, flechas para moverse (como los radios nativos)
// y un único valor para el formulario.
//
// <ui-radio-group name="plan" label="Plan" value="free" inline>
//   <ui-radio value="free">Gratis</ui-radio>
//   <ui-radio value="pro">Pro</ui-radio>
// </ui-radio-group>
export class UiRadioGroup extends LitElement {
  static formAssociated = true;

  static properties = {
    name: { reflect: true },
    value: { reflect: true },
    label: {},
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    inline: { type: Boolean, reflect: true },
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

      .radios {
        display: flex;
        flex-direction: column;
        gap: var(--ui-space-sm);
      }

      :host([inline]) .radios {
        flex-flow: row wrap;
        gap: var(--ui-space-sm) var(--ui-space-lg);
      }

      :host(:is([disabled], [data-form-disabled])) ::slotted(ui-radio) {
        opacity: 0.5;
        pointer-events: none;
      }
    `,
  ];

  #internals = this.attachInternals();
  #defaultValue = '';
  #defaultCaptured = false;
  #fieldsetDisabled = false; // lo impone un <fieldset disabled> ancestro

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.required = false;
    this.disabled = false;
    this.inline = false;

    // Los clics y teclas de los radios hijos llegan aquí por burbujeo
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKeydown);
  }

  get form() {
    return this.#internals.form;
  }

  get validity() {
    return this.#internals.validity;
  }

  get #radios() {
    return [...this.querySelectorAll('ui-radio')];
  }

  get #enabledRadios() {
    return this.#isDisabled ? [] : this.#radios.filter((radio) => !radio.disabled);
  }

  // Estado efectivo: lo que puso el autor (atributo/propiedad) o un fieldset ancestro
  get #isDisabled() {
    return this.disabled || this.#fieldsetDisabled;
  }

  // El valor de un radio puede llegar como número (2) y el del grupo como cadena ("2")
  #sameValue(radio) {
    return String(radio.value) === String(this.value);
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.#defaultCaptured) return;
    this.#defaultCaptured = true;
    this.#defaultValue = this.value; // valor al que vuelve con form.reset() (solo la primera conexión)
  }

  updated(changed) {
    if (changed.has('value')) {
      this.#internals.setFormValue(this.value || null);
    }

    this.#syncRadios();

    // Como en los radios nativos: sin ninguno habilitado no hay nada que validar (ni a dónde ir)
    const [firstEnabled] = this.#enabledRadios;
    if (this.required && !this.value && firstEnabled) {
      this.#internals.setValidity({ valueMissing: true }, 'Selecciona una opción', firstEnabled);
    } else {
      this.#internals.setValidity({});
    }
  }

  // Enfocar el grupo enfoca su radio alcanzable (el marcado o el primero habilitado)
  focus(options) {
    this.#radios.find((radio) => radio.tabIndex === 0)?.focus(options);
  }

  formResetCallback() {
    this.value = this.#defaultValue;
  }

  // El navegador lo llama cuando cambia el estado disabled por un <fieldset disabled> ancestro.
  // No se toca la propiedad `disabled` (es del autor): si no, al rehabilitar el fieldset se perdería.
  formDisabledCallback(disabled) {
    this.#fieldsetDisabled = disabled;
    this.toggleAttribute('data-form-disabled', disabled);
    this.requestUpdate();
  }

  formStateRestoreCallback(state) {
    this.value = state ?? '';
  }

  // Marca el radio del valor actual y deja un único radio alcanzable con Tab (roving tabindex)
  #syncRadios() {
    const enabled = this.#enabledRadios;
    const tabbable = enabled.find((radio) => this.#sameValue(radio)) ?? enabled[0];

    for (const radio of this.#radios) {
      radio.checked = this.#sameValue(radio);
      radio.tabIndex = radio === tabbable ? 0 : -1;
    }
  }

  #select(radio, { focus = false } = {}) {
    const changed = !this.#sameValue(radio);
    this.value = String(radio.value); // como en los radios nativos, el valor del grupo es una cadena
    if (focus) radio.focus();

    if (changed) {
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  #onClick = (event) => {
    const radio = event.target.closest?.('ui-radio');
    if (radio && this.#enabledRadios.includes(radio)) {
      this.#select(radio, { focus: true });
    }
  };

  #onKeydown = (event) => {
    const radio = event.target.closest?.('ui-radio');
    const enabled = this.#enabledRadios;
    if (!radio || !enabled.length) return;

    if (event.key === ' ') {
      event.preventDefault();
      if (enabled.includes(radio)) this.#select(radio);
      return;
    }

    const step = ARROW_STEPS[event.key];
    if (!step) return;

    // Las flechas mueven y marcan a la vez; al llegar al final vuelven al principio
    event.preventDefault();
    const current = enabled.indexOf(radio);
    const next = enabled[(current + step + enabled.length) % enabled.length];
    this.#select(next, { focus: true });
  };

  render() {
    return html`
      ${this.label
        ? html`<div id="label" class=${labelClass(this)} part="label">${this.label}${requiredMark(this.required)}</div>`
        : nothing}
      <div
        class="radios"
        part="radios"
        role="radiogroup"
        aria-labelledby=${this.label ? 'label' : nothing}
        aria-required=${this.required ? 'true' : nothing}
        aria-disabled=${this.#isDisabled ? 'true' : nothing}
        aria-invalid=${isInvalid(this) ? 'true' : nothing}
        aria-describedby=${describedBy(this)}
      >
        <slot @slotchange=${() => this.requestUpdate()}></slot>
      </div>
      ${fieldMessages(this)}
    `;
  }
}

customElements.define('ui-radio-group', UiRadioGroup);
