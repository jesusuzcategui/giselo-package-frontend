// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { THEMES, DEFAULT_THEME, STORAGE_KEY, THEME_CHANGE_EVENT, getTheme, setTheme, isTheme, syncThemeColor } from '../../src/services/theme.js';

const root = join(import.meta.dirname, '..', '..');
const themesCss = readFileSync(join(root, 'src/styles/themes.css'), 'utf8');
const indexHtml = readFileSync(join(root, 'index.html'), 'utf8');

function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)) };
}

describe('theme service', () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
    document.head.innerHTML = '';
  });

  it('lists Mocha (default) and the 7 alternative themes', () => {
    expect(DEFAULT_THEME).toBe('mocha');
    expect(THEMES.map((t) => t.id)).toEqual(['mocha', 'latte', 'dracula', 'gruvbox', 'everforest', 'nord', 'tokyo-night', 'green-clear']);
    expect(THEMES.filter((t) => t.scheme === 'light').map((t) => t.id)).toEqual(['latte', 'green-clear']);
  });

  it('has a CSS block for every theme except the default one', () => {
    const css = [...themesCss.matchAll(/:root\[data-theme='([\w-]+)'\]/g)].map((m) => m[1]);

    expect(css).toEqual(THEMES.map((t) => t.id).filter((id) => id !== DEFAULT_THEME));
  });

  it('keeps the pre-paint script of index.html in sync with THEMES', () => {
    const list = JSON.parse(indexHtml.match(/const themes = (\[[^\]]+\]);/)[1].replaceAll("'", '"'));

    expect(list).toEqual(THEMES.map((t) => t.id));
  });

  it('declares the color scheme of each theme', () => {
    // Bloque propio del tema o bloque compartido que lo incluye: :root:is([data-theme='latte'], …) { … }
    const blocks = [...themesCss.matchAll(/:root(?::is\(([^)]*)\)|\[data-theme='([\w-]+)'\])\s*\{([^}]*)\}/g)];

    for (const { id, scheme } of THEMES.filter((t) => t.id !== DEFAULT_THEME)) {
      const own = blocks.filter((m) => (m[1] ? m[1].includes(`data-theme='${id}'`) : m[2] === id)).map((m) => m[3]);
      expect(own.join('\n'), id).toContain(`color-scheme: ${scheme};`);
    }
  });

  it('reads the current theme, falling back to the default', () => {
    expect(getTheme()).toBe('mocha');

    document.documentElement.dataset.theme = 'nord';
    expect(getTheme()).toBe('nord');

    document.documentElement.dataset.theme = 'inventado';
    expect(getTheme()).toBe('mocha');
  });

  it('applies, remembers and announces the theme', () => {
    const storage = memoryStorage();
    const onChange = vi.fn();
    window.addEventListener(THEME_CHANGE_EVENT, onChange);

    expect(setTheme('dracula', { storage })).toBe('dracula');
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);

    expect(document.documentElement.dataset.theme).toBe('dracula');
    expect(storage.getItem(STORAGE_KEY)).toBe('dracula');
    expect(onChange.mock.calls[0][0].detail).toEqual({ theme: 'dracula' });
  });

  it('ignores unknown themes', () => {
    expect(setTheme('inventado', { storage: memoryStorage() })).toBe('mocha');
    expect(isTheme('inventado')).toBe(false);
  });

  it('still applies the theme when storage is not available', () => {
    const storage = { setItem: () => { throw new Error('bloqueado'); } };

    expect(setTheme('nord', { storage })).toBe('nord');
    expect(document.documentElement.dataset.theme).toBe('nord');
  });

  it('updates the browser theme color with the background of the theme', () => {
    document.head.innerHTML = '<meta name="theme-color" content="#1e1e2e">';
    document.documentElement.style.setProperty('--ui-background', '#eff1f5');

    setTheme('latte', { storage: memoryStorage() });

    expect(document.head.querySelector('meta[name="theme-color"]').content).toBe('#eff1f5');
    document.documentElement.style.removeProperty('--ui-background');
  });

  // El script de index.html aplica el tema antes de pintar, cuando el CSS aún no se puede leer:
  // al arrancar la app hay que volver a sincronizar el theme-color con el fondo del tema
  it('syncs the theme color with the applied theme on start', () => {
    document.head.innerHTML = '<meta name="theme-color" content="#1e1e2e">';
    document.documentElement.style.setProperty('--ui-background', '#282a36');

    syncThemeColor();

    expect(document.head.querySelector('meta[name="theme-color"]').content).toBe('#282a36');
    document.documentElement.style.removeProperty('--ui-background');
  });
});
