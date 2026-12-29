// src/components/molecules/ui-select.js
import { LitElement, html, css, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { classMap } from 'lit/directives/class-map.js';
import { ChevronDown } from '../../icons/lucide.js';
import { baseStyles, controlStyles } from '../../styles/shared.js';
import { fieldProperties, fieldStyles, fieldMessages, describedBy, isInvalid, requiredMark, labelClass } from '../field.js';
import { jsonAttribute } from '../../utils/json-attribute.js';
import '../atoms/ui-icon.js';

// Quita tildes y pasa a minúsculas para comparar: "peru" encuentra "Perú"
const normalize = (text) => String(text).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

// Selector propio (sin <select> nativo), con búsqueda opcional.
// Sigue el patrón ARIA "combobox + listbox" y participa en formularios como un <select>.
//
// <ui-select label="País" name="pais" placeholder="Elige un país" searchable></ui-select>
// el.options = [{ value: 've', label: 'Venezuela' }, ...]
// <ui-select options='[{"value":"ve","label":"Venezuela"}]'></ui-select>   → igual, como atributo JSON (Astro y otros)
//
// Teclado: ↑ ↓ moverse · Enter elegir · Escape cerrar · Tab salir
//          sin `searchable`: Espacio abre/elige, Inicio/Fin, escribir una letra salta a la opción
export class UiSelect extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    // Propiedad (array) o atributo con el mismo JSON: los frameworks que solo escriben atributos lo necesitan
    options: { converter: jsonAttribute({ name: 'ui-select', fallback: [] }) },
    value: { reflect: true },
    name: { reflect: true },
    label: {},
    placeholder: {},
    emptyText: { attribute: 'empty-text' },
    searchable: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    ...fieldProperties,
    _open: { state: true },
    _query: { state: true },
    _activeIndex: { state: true },
  };

  static styles = [
    baseStyles,
    controlStyles,
    fieldStyles,
    css`
      :host {
        display: block;
      }

      .wrapper {
        position: relative;
      }

      .field {
        display: flex;
        align-items: center;
        padding-right: 36px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        cursor: pointer;
        user-select: none;
      }

      input.field {
        cursor: text;
      }

      :host(:is([disabled], [data-form-disabled])) .field {
        cursor: not-allowed;
      }

      .placeholder {
        color: var(--ui-text-subtle);
      }

      .chevron {
        position: absolute;
        top: 50%;
        right: 10px;
        color: var(--ui-text-muted);
        translate: 0 -50%;
        transition: rotate var(--ui-transition);
        pointer-events: none;
      }

      .open .chevron {
        rotate: 180deg;
      }

      .listbox {
        position: absolute;
        top: calc(100% + 2px);
        right: 0;
        left: 0;
        z-index: 1000;
        max-height: 15rem;
        margin: 0;
        padding: var(--ui-space-xs) 0;
        overflow-y: auto;
        border: var(--ui-border-width) solid var(--ui-border);
        border-radius: var(--ui-radius);
        background-color: var(--ui-surface);
        list-style: none;
        animation: ui-select-open var(--ui-motion-duration, 0ms) var(--ui-motion-easing, ease-out);
        transform-origin: top;
      }

      @keyframes ui-select-open {
        from {
          opacity: 0;
          transform: translateY(-4px);
        }
      }

      .option,
      .empty {
        padding: var(--ui-space-sm) var(--ui-control-padding);
      }

      .option {
        color: var(--ui-text-muted);
        cursor: pointer;
      }

      .option.selected {
        color: var(--ui-primary-text);
      }

      .option.active {
        background-color: var(--ui-muted);
        color: var(--ui-text);
      }

      .empty {
        color: var(--ui-text-subtle);
      }
    `,
  ];

  #internals = this.attachInternals();
  #defaultValue = '';
  #defaultCaptured = false;
  #fieldsetDisabled = false; // lo impone un <fieldset disabled> ancestro
  #entries = []; // opciones con su índice original y su texto normalizado (se calcula una vez)
  #visible = []; // opciones que coinciden con la búsqueda

  constructor() {
    super();
    this.options = [];
    this.value = '';
    this.label = '';
    this.placeholder = 'Selecciona una opción';
    this.emptyText = 'Sin resultados';
    this.searchable = false;
    this.required = false;
    this.disabled = false;
    this.invalid = false;
    this._open = false;
    this._query = '';
    this._activeIndex = 0;
  }

  get form() {
    return this.#internals.form;
  }

  get validity() {
    return this.#internals.validity;
  }

  get #selected() {
    return this.options.find((option) => option.value === this.value);
  }

  get #field() {
    return this.renderRoot.querySelector('.field');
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

  willUpdate(changed) {
    if (changed.has('options')) {
      this.#entries = this.options.map((option, index) => ({ option, index, key: normalize(option.label) }));
    }

    if (changed.has('options') || changed.has('_query')) {
      const query = normalize(this._query);
      this.#visible = query ? this.#entries.filter((entry) => entry.key.includes(query)) : this.#entries;
    }
  }

  updated(changed) {
    // Como un <select> nativo: sin opción elegida no se envía nada (tampoco si su opción ya no existe)
    const selected = this.#selected;
    if (changed.has('value') || changed.has('options')) {
      this.#internals.setFormValue(selected ? this.value : null);
    }

    if (this.required && !selected && !this.#isDisabled) {
      this.#internals.setValidity({ valueMissing: true }, 'Selecciona una opción', this.#field);
    } else {
      this.#internals.setValidity({});
    }

    // Mantiene visible la opción activa al moverse con el teclado
    if (this._open && (changed.has('_activeIndex') || changed.has('_open'))) {
      this.renderRoot.querySelector('.option.active')?.scrollIntoView?.({ block: 'nearest' });
    }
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
    this.value = typeof state === 'string' ? state : '';
  }

  #open() {
    if (this.#isDisabled || this._open) return;

    const selectedIndex = this.#entries.findIndex((entry) => entry.option.value === this.value);
    this._query = '';
    this._activeIndex = Math.max(selectedIndex, 0);
    this._open = true;
  }

  #close() {
    this._open = false;
    this._query = '';
  }

  #toggle() {
    if (this._open) this.#close();
    else this.#open();
  }

  #select(option) {
    const changed = option.value !== this.value;
    this.value = option.value;
    this.#close();

    if (changed) {
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  #selectActive() {
    const entry = this.#visible[this._activeIndex];
    if (entry) this.#select(entry.option);
  }

  #moveActive(position) {
    const last = this.#visible.length - 1;
    this._activeIndex = Math.min(Math.max(position, 0), Math.max(last, 0));
  }

  // Salta a la siguiente opción que empieza por la letra escrita (como un <select> nativo)
  #typeahead(char) {
    this.#open();
    const target = normalize(char);
    const total = this.#entries.length;

    for (let offset = 1; offset <= total; offset++) {
      const index = (this._activeIndex + offset) % total;
      if (this.#entries[index].key.startsWith(target)) {
        this._activeIndex = index;
        return;
      }
    }
  }

  #onKeydown(event) {
    const { key } = event;

    switch (key) {
      case 'ArrowDown':
        event.preventDefault();
        if (this._open) this.#moveActive(this._activeIndex + 1);
        else this.#open();
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (this._open) this.#moveActive(this._activeIndex - 1);
        else this.#open();
        break;

      case 'Home':
      case 'End':
        // En modo búsqueda, Inicio/Fin mueven el cursor del texto
        if (this._open && !this.searchable) {
          event.preventDefault();
          this.#moveActive(key === 'Home' ? 0 : this.#visible.length - 1);
        }
        break;

      case 'Enter':
        if (this._open) {
          event.preventDefault();
          this.#selectActive();
        } else if (!this.searchable) {
          event.preventDefault();
          this.#open();
        }
        break;

      case ' ':
        // En modo búsqueda, el espacio se escribe
        if (!this.searchable) {
          event.preventDefault();
          if (this._open) this.#selectActive();
          else this.#open();
        }
        break;

      case 'Escape':
        if (this._open) {
          event.preventDefault();
          this.#close();
        }
        break;

      case 'Tab':
        this.#close();
        break;

      default:
        if (!this.searchable && key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          this.#typeahead(key);
        }
    }
  }

  #onSearch(event) {
    this._query = event.target.value;
    this._activeIndex = 0;
    this._open = true;
  }

  #onFocusOut(event) {
    // Si el foco sale del componente, se cierra
    if (!this.renderRoot.contains(event.relatedTarget)) {
      this.#close();
    }
  }

  #renderField(selected, activeId) {
    const aria = {
      expanded: this._open ? 'true' : 'false',
      controls: this._open ? 'listbox' : nothing,
      labelledby: this.label ? 'label' : nothing,
      label: this.label ? nothing : this.placeholder,
    };

    if (this.searchable) {
      return html`
        <input
          class="control field"
          part="field"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded=${aria.expanded}
          aria-controls=${aria.controls}
          aria-activedescendant=${activeId}
          aria-labelledby=${aria.labelledby}
          aria-label=${aria.label}
          aria-required=${this.required ? 'true' : nothing}
          aria-invalid=${isInvalid(this) ? 'true' : nothing}
          aria-describedby=${describedBy(this)}
          .value=${live(this._open ? this._query : (selected?.label ?? ''))}
          placeholder=${selected?.label ?? this.placeholder}
          ?disabled=${this.#isDisabled}
          @click=${this.#open}
          @input=${this.#onSearch}
          @keydown=${this.#onKeydown}
        />
      `;
    }

    return html`
      <div
        class="control field"
        part="field"
        role="combobox"
        tabindex=${this.#isDisabled ? '-1' : '0'}
        aria-haspopup="listbox"
        aria-expanded=${aria.expanded}
        aria-controls=${aria.controls}
        aria-activedescendant=${activeId}
        aria-labelledby=${aria.labelledby}
        aria-label=${aria.label}
        aria-required=${this.required ? 'true' : nothing}
        aria-invalid=${isInvalid(this) ? 'true' : nothing}
          aria-describedby=${describedBy(this)}
        aria-disabled=${this.#isDisabled ? 'true' : nothing}
        @click=${this.#toggle}
        @keydown=${this.#onKeydown}
      >
        <span class=${selected ? 'value' : 'placeholder'}>${selected?.label ?? this.placeholder}</span>
      </div>
    `;
  }

  #renderListbox() {
    return html`
      <ul
        id="listbox"
        class="listbox"
        part="listbox"
        role="listbox"
        aria-labelledby=${this.label ? 'label' : nothing}
        @mousedown=${(event) => event.preventDefault() /* mantiene el foco en el campo */}
      >
        ${this.#visible.length
          ? repeat(
              this.#visible,
              (entry) => entry.index,
              (entry, position) => html`
                <li
                  id="option-${entry.index}"
                  class=${classMap({
                    option: true,
                    active: position === this._activeIndex,
                    selected: entry.option.value === this.value,
                  })}
                  part="option"
                  role="option"
                  aria-selected=${entry.option.value === this.value ? 'true' : 'false'}
                  @click=${() => this.#select(entry.option)}
                  @mousemove=${() => (this._activeIndex = position)}
                >
                  ${entry.option.label}
                </li>
              `,
            )
          : html`<li class="empty" role="presentation">${this.emptyText}</li>`}
      </ul>
    `;
  }

  render() {
    const selected = this.#selected;
    const active = this._open ? this.#visible[this._activeIndex] : undefined;
    const activeId = active ? `option-${active.index}` : nothing;

    return html`
      ${this.label
        ? html`<label id="label" class=${labelClass(this)} part="label" @click=${() => this.#field?.focus()}>${this.label}${requiredMark(this.required)}</label>`
        : nothing}
      <div class=${classMap({ wrapper: true, open: this._open })} @focusout=${this.#onFocusOut}>
        ${this.#renderField(selected, activeId)}
        <ui-icon class="chevron" .icon=${ChevronDown} size="16"></ui-icon>
        ${this._open ? this.#renderListbox() : nothing}
      </div>
      ${fieldMessages(this)}
    `;
  }
}

customElements.define('ui-select', UiSelect);
