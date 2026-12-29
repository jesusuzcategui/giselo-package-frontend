// src/services/theme.js
// Temas de color: cambian solo los tokens --ui-* (ver src/styles/themes.css).
// El tema se guarda en localStorage y se aplica antes de pintar con el script de index.html
// (sin parpadeo del tema anterior). También se puede forzar con ?theme=nord en la URL.

export const THEMES = [
  { id: 'mocha', label: 'Catppuccin Mocha', scheme: 'dark' },
  { id: 'latte', label: 'Catppuccin Latte', scheme: 'light' },
  { id: 'dracula', label: 'Dracula', scheme: 'dark' },
  { id: 'gruvbox', label: 'Gruvbox', scheme: 'dark' },
  { id: 'everforest', label: 'Everforest', scheme: 'dark' },
  { id: 'nord', label: 'Nord', scheme: 'dark' },
  { id: 'tokyo-night', label: 'Tokyo Night', scheme: 'dark' },
  { id: 'green-clear', label: 'Green clear', scheme: 'light' },
];

export const DEFAULT_THEME = 'mocha';
export const STORAGE_KEY = 'ui-theme';
export const THEME_CHANGE_EVENT = 'ui-theme-change';

export const isTheme = (id) => THEMES.some((theme) => theme.id === id);

export function getTheme(root = document.documentElement) {
  const current = root.dataset.theme;
  return isTheme(current) ? current : DEFAULT_THEME;
}

// La barra del navegador en móvil (meta theme-color) acompaña al fondo del tema
export function syncThemeColor(root = document.documentElement) {
  const background = getComputedStyle(root).getPropertyValue('--ui-background').trim();
  const meta = root.ownerDocument.querySelector('meta[name="theme-color"]');
  if (meta && background) meta.setAttribute('content', background);
}

// Aplica el tema, lo recuerda y avisa (evento en window). Devuelve el tema aplicado.
export function setTheme(id, { root = document.documentElement, storage = globalThis.localStorage } = {}) {
  const theme = isTheme(id) ? id : DEFAULT_THEME;
  root.dataset.theme = theme;

  try {
    storage?.setItem(STORAGE_KEY, theme);
  } catch {
    // almacenamiento no disponible (modo privado estricto): el tema se aplica igual
  }

  syncThemeColor(root);

  globalThis.dispatchEvent?.(new CustomEvent(THEME_CHANGE_EVENT, { detail: { theme } }));
  return theme;
}
