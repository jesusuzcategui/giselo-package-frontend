// src/components/organisms/modal-service.js
// Modales lanzados desde JavaScript, sin escribir HTML. Cada uno se crea al vuelo, se abre,
// devuelve una promesa con la respuesta y se elimina del DOM al cerrarse.
//
//   const ok = await confirmModal({ title: 'Eliminar', message: '¿Seguro?', danger: true });
//   await alertModal({ title: 'Guardado', message: 'Los cambios se guardaron.' });
//   const value = await openModal({ title: '…', message: '…', size: 'large',
//                                   buttons: [{ label: 'Sí', value: 'si', variant: 'primary' }] });
//
// El texto se inserta como texto (nunca como HTML). Para contenido propio, `content` acepta un nodo.
import './ui-modal.js';
import '../atoms/ui-heading.js';
import '../atoms/ui-text.js';
import '../atoms/ui-button.js';

function element(tag, properties = {}, text) {
  const node = document.createElement(tag);
  Object.assign(node, properties);
  if (text !== undefined) node.textContent = String(text);
  return node;
}

// Resuelve con el `value` del botón pulsado, o null si se cerró de otra forma (Escape, ×, clic fuera,
// o un listener de ui-before-show que canceló la apertura)
export function openModal({
  title,
  message,
  content,
  size = 'default',
  alert = false,
  buttons = [{ label: 'Aceptar', value: true, variant: 'primary' }],
  bgClose = true,
  escClose = true,
} = {}) {
  const modal = element('ui-modal', { size, alert, bgClose, escClose });
  if (title) modal.append(element('ui-heading', { slot: 'header', level: 2 }, title));
  else modal.label = 'Aviso'; // sin título, el diálogo necesita un nombre accesible
  if (message) modal.append(element('ui-text', {}, message));
  if (content instanceof Node) modal.append(content);

  // `buttons: null` (o algo que no sea una lista) = sin botones
  const list = Array.isArray(buttons) ? buttons : [];
  let result = null;
  let answered = false;
  if (list.length) {
    const footer = element('div', { slot: 'footer' });
    for (const { label, value, variant = 'default', autofocus = false } of list) {
      const button = element('ui-button', { variant }, label);
      if (autofocus) button.setAttribute('autofocus', '');
      button.addEventListener('click', () => {
        if (answered) return; // un doble clic no cambia la respuesta
        answered = true;
        result = value;
        modal.hide('button');
      });
      footer.append(button);
    }
    modal.append(footer);
  }

  document.body.append(modal);

  return new Promise((resolve) => {
    let done = false;
    const finish = (value) => {
      if (done) return;
      done = true;
      modal.remove();
      resolve(value);
    };

    modal.addEventListener('ui-hidden', () => finish(result), { once: true });
    // Si ui-before-show se canceló, nunca habrá ui-hidden: se resuelve con null
    modal.show().then((shown) => {
      if (!shown) finish(null);
    });
  });
}

// true si se confirma; false si se cancela o se cierra. El foco empieza en "Cancelar" (la opción segura).
export async function confirmModal({
  title = '¿Estás seguro?',
  message,
  confirmText = 'Aceptar',
  cancelText = 'Cancelar',
  danger = false,
} = {}) {
  const value = await openModal({
    title,
    message,
    alert: true,
    buttons: [
      { label: cancelText, value: false, autofocus: true },
      { label: confirmText, value: true, variant: danger ? 'danger' : 'primary' },
    ],
  });
  return value === true;
}

// Aviso con un único botón. Se resuelve al cerrarlo.
export async function alertModal({ title, message, okText = 'Aceptar' } = {}) {
  await openModal({ title, message, alert: true, buttons: [{ label: okText, value: true, variant: 'primary', autofocus: true }] });
}
