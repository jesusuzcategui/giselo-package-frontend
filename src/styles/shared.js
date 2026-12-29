// Estilos compartidos por los componentes del sistema de diseño.
// Se importan en `static styles` de cada componente: [baseStyles, ...].
import { css } from 'lit';

// Base de todo componente: tipografía del sistema, box-sizing y soporte de [hidden]
export const baseStyles = css`
  :host {
    box-sizing: border-box;
    font-family: var(--ui-font);
  }

  :host([hidden]),
  [hidden] {
    display: none !important;
  }

  /* border-box directo (no "inherit"): la herencia pasa por los <slot>, que tienen content-box */
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
`;

// Controles de formulario (ui-input, ui-select): misma altura, borde, foco y estados
export const controlStyles = css`
  .label {
    display: block;
    margin-bottom: var(--ui-space-xs);
    color: var(--ui-text);
    font-size: var(--ui-font-size-sm);
  }

  .control {
    width: 100%;
    height: var(--ui-control-height);
    margin: 0;
    padding: 0 var(--ui-control-padding);
    border: var(--ui-border-width) solid var(--ui-control-border);
    border-radius: var(--ui-radius);
    background-color: var(--ui-surface);
    color: var(--ui-text);
    font: inherit;
    outline: none;
    transition:
      border-color var(--ui-transition),
      background-color var(--ui-transition);
  }

  .control:hover:not(:focus) {
    border-color: var(--ui-border-strong);
  }

  .control::placeholder {
    color: var(--ui-text-subtle);
  }

  .control:focus {
    border-color: var(--ui-primary-text);
  }

  :host([invalid]) .control,
  :host([error]:not([error=''])) .control {
    border-color: var(--ui-danger);
  }

  /* Con error, el borde sigue rojo al enfocar: un anillo azul marca el foco (WCAG 2.4.7) */
  :host([invalid]) .control:focus,
  :host([error]:not([error=''])) .control:focus {
    outline: var(--ui-focus-ring);
    outline-offset: 1px;
  }

  /* En alto contraste el color del borde se fuerza al del sistema: el foco necesita un contorno */
  @media (forced-colors: active) {
    .control:focus {
      outline: var(--ui-focus-ring);
      outline-offset: 1px;
    }
  }

  /* Deshabilitado por el atributo o por un <fieldset disabled> ancestro */
  :host(:is([disabled], [data-form-disabled])) .control {
    background-color: var(--ui-muted);
    border-color: var(--ui-border);
    color: var(--ui-text-subtle);
    cursor: not-allowed;
  }
`;
