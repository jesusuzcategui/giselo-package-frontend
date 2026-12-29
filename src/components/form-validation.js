// src/components/form-validation.js
// Validación de formularios con mensajes junto a cada campo (en vez del globo del navegador).
// Uso: <form novalidate @submit=${(e) => { e.preventDefault(); if (validateForm(e.target)) enviar(); }}>
//      clearErrorsOnInput(form)  → quita el error de un campo en cuanto el usuario lo corrige

export const FIELD_SELECTOR = 'ui-input, ui-select, ui-radio-group, ui-checkbox, ui-switch';

// Primer motivo de invalidez que se encuentra → mensaje que se muestra
export const MESSAGES = {
  valueMissing: 'Este campo es obligatorio.',
  typeMismatch: 'El formato no es válido.',
  patternMismatch: 'El formato no es válido.',
  tooShort: 'El texto es demasiado corto.',
  tooLong: 'El texto es demasiado largo.',
  rangeUnderflow: 'El valor es demasiado bajo.',
  rangeOverflow: 'El valor es demasiado alto.',
  stepMismatch: 'El valor no es válido.',
  badInput: 'El valor no es válido.',
};

// Restricciones que se comprueban, en orden: la primera que falla es la que se muestra.
// La lista no depende del mapa de mensajes: uno parcial no desactiva las demás restricciones.
const FLAGS = Object.keys(MESSAGES);

export function errorFor(validity, messages = MESSAGES) {
  const reason = FLAGS.find((flag) => validity?.[flag]);
  return reason ? (messages[reason] ?? MESSAGES[reason]) : '';
}

// Marca cada campo con su error (o lo limpia), enfoca el primero inválido y devuelve si todo es válido
export function validateForm(form, messages = MESSAGES) {
  const invalid = [];

  for (const field of form?.querySelectorAll(FIELD_SELECTOR) ?? []) {
    field.error = errorFor(field.validity, messages);
    if (field.error) invalid.push(field);
  }

  invalid[0]?.focus();
  return invalid.length === 0;
}

export function clearErrorsOnInput(form, messages = MESSAGES) {
  const clear = (event) => {
    // composedPath atraviesa el Shadow DOM: el evento puede nacer en el <input> interno del campo
    const field = event.composedPath().find((node) => node.matches?.(FIELD_SELECTOR));
    if (!field?.error) return;

    // La validez se recalcula al renderizar, después del evento. Si sigue inválido, se actualiza el
    // mensaje: puede haber cambiado el motivo (p. ej. de "obligatorio" a "formato no válido").
    Promise.resolve(field.updateComplete)
      .then(() => {
        field.error = errorFor(field.validity, messages);
      })
      .catch(() => {}); // un error de render no debe llegar como promesa rechazada
  };
  form.addEventListener('input', clear);
  form.addEventListener('change', clear);
  return () => {
    form.removeEventListener('input', clear);
    form.removeEventListener('change', clear);
  };
}
