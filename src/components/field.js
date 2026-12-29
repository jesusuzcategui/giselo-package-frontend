// src/components/field.js
// Piezas compartidas por los campos de formulario (ui-input, ui-select, ui-radio-group,
// ui-checkbox, ui-switch): indicador de obligatorio, texto de ayuda y mensaje de error,
// conectados con aria-describedby / aria-invalid para que los lectores de pantalla los anuncien.
import { html, css, nothing } from 'lit';
import { CircleAlert } from '../icons/lucide.js';
import './atoms/ui-icon.js';

// Propiedades que añade cada campo:
//   help:       texto de ayuda bajo el campo (o contenido rico con slot="help")
//   error:      mensaje de error; marca el campo como inválido mientras tenga texto
//   hide-label: oculta el label a la vista, pero lo mantiene para lectores de pantalla
export const fieldProperties = {
  help: {},
  error: { reflect: true },
  hideLabel: { attribute: 'hide-label', type: Boolean, reflect: true },
};

export const fieldStyles = css`
  .required {
    margin-left: 0.15em;
    color: var(--ui-danger);
  }

  .help,
  .error {
    margin: var(--ui-space-xs) 0 0;
    font-size: var(--ui-font-size-sm);
    line-height: 1.4;
  }

  .help {
    color: var(--ui-text-muted);
  }

  .error {
    display: flex;
    align-items: flex-start;
    gap: var(--ui-space-xs);
    color: var(--ui-danger);
  }

  /* Vacío ocupa 0px pero sigue existiendo: es una región aria-live que debe estar antes del mensaje */
  .error:empty {
    margin: 0;
  }

  .error ui-icon {
    margin-top: 1px;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }
`;

export function hasHelp(host) {
  return Boolean(host.help) || host.querySelector(':scope > [slot="help"]') !== null;
}

export function isInvalid(host) {
  return Boolean(host.invalid) || Boolean(host.error);
}

// ids de la ayuda y del error que describen al control (o nada si no hay)
export function describedBy(host) {
  const ids = [];
  if (hasHelp(host)) ids.push('help');
  if (host.error) ids.push('error');
  return ids.length ? ids.join(' ') : nothing;
}

// Asterisco visual: los lectores de pantalla ya anuncian "obligatorio" por required/aria-required
export function requiredMark(required) {
  return required ? html`<span class="required" aria-hidden="true">*</span>` : nothing;
}

export function labelClass(host) {
  return host.hideLabel ? 'label visually-hidden' : 'label';
}

// Ayuda y error bajo el campo. Sin espacios entre etiquetas: .error:empty debe poder aplicar.
export function fieldMessages(host) {
  const error = host.error
    ? html`<ui-icon .icon=${CircleAlert} size="16"></ui-icon><span>${host.error}</span>`
    : nothing;

  return html`<div id="help" class="help" part="help" ?hidden=${!hasHelp(host)}><slot name="help" @slotchange=${() => host.requestUpdate()}>${host.help}</slot></div><div id="error" class="error" part="error" aria-live="polite">${error}</div>`;
}
