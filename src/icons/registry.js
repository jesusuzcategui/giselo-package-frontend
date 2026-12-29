// src/icons/registry.js

// Registro de iconos por nombre, para usar <ui-icon name="search">.
// Solo entran en el build los iconos que se registran (Lucide es tree-shakeable).
const icons = new Map();
let sorted = null; // caché de los nombres ordenados (se invalida al registrar)

// registerIcons({ search: Search, 'trash-2': Trash2 })
export function registerIcons(map) {
  if (!map || typeof map !== 'object') {
    throw new TypeError('registerIcons: se espera un objeto { nombre: icono }');
  }

  for (const [name, node] of Object.entries(map)) {
    if (icons.has(name)) console.warn(`registerIcons: el icono "${name}" ya estaba registrado; se sobrescribe`);
    icons.set(name, node);
  }
  sorted = null;
}

export function getIcon(name) {
  return icons.get(name);
}

export function iconNames() {
  sorted ??= [...icons.keys()].sort();
  return [...sorted]; // copia: quien la recibe no puede alterar la caché
}
