// src/controllers/toggle.js
// Abre y cierra modales y drawers desde cualquier botón o enlace, sin JavaScript propio (como uk-toggle):
//   <ui-button data-ui-toggle="mi-modal">Abrir</ui-button>
//   <a href="#" data-ui-toggle="menu">Menú</a>
// El destino se busca por id en el mismo árbol que el botón (documento o Shadow DOM).
export const TOGGLE_ATTRIBUTE = 'data-ui-toggle';

const installedOn = new WeakSet();

export function findToggleTarget(trigger) {
  const id = trigger.getAttribute(TOGGLE_ATTRIBUTE);
  if (!id) return null;
  return trigger.getRootNode().getElementById?.(id) ?? document.getElementById(id);
}

// Un único listener en el documento (delegación): sirve para botones que existan ya o se creen después
export function installToggleTriggers(doc = document) {
  if (installedOn.has(doc)) return;
  installedOn.add(doc);

  doc.addEventListener('click', (event) => {
    // Solo el clic principal sin modificadores: Ctrl/Cmd+clic en un enlace debe abrir otra pestaña
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    // composedPath atraviesa el Shadow DOM: el clic puede nacer en el <button> interno de un ui-button
    const trigger = event.composedPath().find((node) => node.hasAttribute?.(TOGGLE_ATTRIBUTE));
    if (!trigger) return;

    const target = findToggleTarget(trigger);
    if (typeof target?.toggle !== 'function') return;

    event.preventDefault(); // p. ej. <a href="#">
    target.toggle();
  });
}
