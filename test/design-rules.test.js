// Reglas del sistema de diseño verificadas sobre el código fuente.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { baseStyles } from '../src/styles/shared.js';

const SRC = join(import.meta.dirname, '..', 'src');

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

const tokensFile = join(SRC, 'styles', 'tokens.css');
const sourceFiles = listFiles(SRC).filter((file) => /\.(js|css)$/.test(file) && file !== tokensFile);

describe('Design rules', () => {
  // Con "inherit", la herencia pasa por los <slot> (content-box) y descuadra los anchos
  it('uses border-box directly in the shared base styles', () => {
    expect(baseStyles.cssText).toMatch(/box-sizing:\s*border-box/);
    expect(baseStyles.cssText).not.toMatch(/box-sizing:\s*inherit/);
  });

  it('defines a zero radius token', () => {
    expect(readFileSync(tokensFile, 'utf8')).toMatch(/--ui-radius:\s*0;/);
  });

  it.each(sourceFiles.map((file) => [file.replace(SRC, 'src')]))(
    '%s only uses var(--ui-radius) for border-radius',
    (relative) => {
      const content = readFileSync(join(SRC, '..', relative), 'utf8');
      const radii = [...content.matchAll(/border-radius:\s*([^;]+);/g)].map((match) => match[1].trim());

      expect(radii.every((value) => value === 'var(--ui-radius)')).toBe(true);
    },
  );

  it.each(sourceFiles.map((file) => [file.replace(SRC, 'src')]))(
    '%s uses --ui-* tokens instead of the raw palette',
    (relative) => {
      const content = readFileSync(join(SRC, '..', relative), 'utf8');

      expect(content).not.toMatch(/--color-mocha-/);
    },
  );
});

describe('Accessibility rules (every theme)', () => {
  // Contraste WCAG calculado sobre los valores reales de cada tema (tokens.css + themes.css)
  const tokensCss = readFileSync(tokensFile, 'utf8');
  const themesCss = readFileSync(join(SRC, 'styles', 'themes.css'), 'utf8');
  const declarations = (css) => Object.fromEntries([...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  const rootBlock = tokensCss.slice(tokensCss.indexOf(':root {'), tokensCss.indexOf('}', tokensCss.indexOf(':root {')));
  const base = declarations(rootBlock);
  // Bloques compartidos por varios temas: :root:is([data-theme='latte'], [data-theme='green-clear']) { … }
  const sharedBlocks = [...themesCss.matchAll(/:root:is\(([^)]*)\)\s*\{([^}]*)\}/g)].map((m) => ({
    ids: [...m[1].matchAll(/data-theme='([\w-]+)'/g)].map((id) => id[1]),
    tokens: declarations(m[2]),
  }));
  const ownBlocks = Object.fromEntries(
    [...themesCss.matchAll(/:root\[data-theme='([\w-]+)'\]\s*\{([^}]*)\}/g)].map((m) => [m[1], declarations(m[2])]),
  );
  // Tokens de cada tema: los de su bloque más los del bloque compartido que le corresponda
  const themeBlocks = Object.fromEntries(
    Object.entries(ownBlocks).map(([id, tokens]) => [
      id,
      { ...sharedBlocks.find((block) => block.ids.includes(id))?.tokens, ...tokens },
    ]),
  );
  const themes = { mocha: {}, ...themeBlocks };

  const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const named = { white: [255, 255, 255], black: [0, 0, 0] };
  // Resuelve un token a [r, g, b]: hex, var(--x) o color-mix(in srgb, A p%, B)
  function resolve(value, theme) {
    const v = value.trim();
    if (v.startsWith('#')) return hexToRgb(v);
    if (named[v]) return named[v];
    const ref = v.match(/^var\((--[\w-]+)\)$/);
    if (ref) return resolve((theme[ref[1]] ?? base[ref[1]]), theme);
    const mixed = v.match(/^color-mix\(in srgb,\s*(.+?)\s+(\d+)%,\s*(.+)\)$/);
    if (mixed) {
      const [a, b, t] = [resolve(mixed[1], theme), resolve(mixed[3], theme), Number(mixed[2]) / 100];
      return a.map((c, i) => c * t + b[i] * (1 - t));
    }
    throw new Error(`No sé resolver ${v}`);
  }
  const token = (name, theme) => resolve(theme[name] ?? base[name], theme);
  const luminance = (rgb) => {
    const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const [r, g, b] = rgb.map(f);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b, theme) => {
    const [l1, l2] = [luminance(token(a, theme)), luminance(token(b, theme))].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };

  const TEXT = ['--ui-text', '--ui-text-muted', '--ui-text-subtle', '--ui-primary-text', '--ui-success', '--ui-warning', '--ui-danger'];
  const FILLS = [
    ['--ui-on-primary', '--ui-primary', '--ui-primary-hover'],
    ['--ui-on-secondary', '--ui-secondary', '--ui-secondary-hover'],
    ['--ui-on-danger', '--ui-danger', '--ui-danger-hover'],
  ];
  const cases = Object.keys(themes).flatMap((name) => TEXT.map((text) => [name, text]));

  it('has the 8 themes', () => {
    expect(Object.keys(themes)).toEqual(['mocha', 'latte', 'dracula', 'gruvbox', 'everforest', 'nord', 'tokyo-night', 'green-clear']);
  });

  it.each(Object.keys(themeBlocks))('%s defines (or shares) every color token of the base theme', (name) => {
    const colorTokens = ['--ui-primary', '--ui-primary-text', '--ui-secondary', '--ui-success', '--ui-warning', '--ui-danger',
      '--ui-background', '--ui-surface', '--ui-muted', '--ui-border', '--ui-border-strong', '--ui-text', '--ui-text-muted',
      '--ui-text-subtle', '--ui-text-on-dark', '--ui-text-on-light', '--ui-on-color', '--ui-on-primary', '--ui-on-secondary',
      '--ui-on-danger', '--ui-primary-hover', '--ui-secondary-hover', '--ui-danger-hover', '--ui-overlay', '--ui-overlay-strong'];

    expect(Object.keys(themeBlocks[name])).toEqual(expect.arrayContaining(colorTokens));
  });

  it.each(cases)('%s: %s reaches 4.5:1 on the background and surfaces (WCAG AA)', (name, text) => {
    expect(contrast(text, '--ui-background', themes[name])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(text, '--ui-surface', themes[name])).toBeGreaterThanOrEqual(4.5);
  });

  // --ui-muted también es fondo de texto: bloques de código, opción activa del selector, cajas de demostración
  it.each(Object.keys(themes).flatMap((name) => ['--ui-text', '--ui-text-muted', '--ui-primary-text'].map((text) => [name, text])))(
    '%s: %s reaches 4.5:1 on --ui-muted',
    (name, text) => {
      expect(contrast(text, '--ui-muted', themes[name])).toBeGreaterThanOrEqual(4.5);
    },
  );

  // La jerarquía visual no se colapsa: el texto tenue es siempre más débil que el atenuado (no el mismo color)
  it.each(Object.keys(themes))('%s: --ui-text-subtle is weaker than --ui-text-muted, and not the same color', (name) => {
    const theme = themes[name];

    expect(contrast('--ui-text-muted', '--ui-background', theme)).toBeGreaterThan(contrast('--ui-text-subtle', '--ui-background', theme));
    expect(token('--ui-text-subtle', theme)).not.toEqual(token('--ui-text-muted', theme));
  });

  it.each(Object.keys(themes))('%s: text on every color fill reaches 4.5:1, also on hover', (name) => {
    for (const [on, fill, hover] of FILLS) {
      expect(contrast(on, fill, themes[name]), `${on} / ${fill}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(on, hover, themes[name]), `${on} / ${hover}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(Object.keys(themes))('%s: form field borders reach 3:1 (WCAG 1.4.11)', (name) => {
    expect(contrast('--ui-control-border', '--ui-background', themes[name])).toBeGreaterThanOrEqual(3);
    expect(contrast('--ui-control-border', '--ui-surface', themes[name])).toBeGreaterThanOrEqual(3);
  });

  it('keeps the focus visible on fields with errors (WCAG 2.4.7)', async () => {
    const { controlStyles } = await import('../src/styles/shared.js');

    expect(controlStyles.cssText).toMatch(/:host\(\[error\]:not\(\[error=''\]\)\) \.control:focus\s*\{\s*outline: var\(--ui-focus-ring\)/);
  });

  // En alto contraste el color del borde se fuerza al del sistema: sin contorno, el foco no se ve
  it('gives focused fields an outline in forced colors', async () => {
    const { controlStyles } = await import('../src/styles/shared.js');

    expect(controlStyles.cssText).toMatch(/@media \(forced-colors: active\) \{\s*\.control:focus \{\s*outline: var\(--ui-focus-ring\)/);
  });

  // Un <fieldset disabled> deshabilita el control sin tocar su atributo disabled: el CSS lo refleja
  it('styles as disabled the controls disabled by an ancestor fieldset', async () => {
    const { controlStyles } = await import('../src/styles/shared.js');

    expect(controlStyles.cssText).toContain(":host(:is([disabled], [data-form-disabled])) .control");
  });
});

describe('Icon imports', () => {
  // 'lucide' entero son 2.524 iconos (3.8 MB en desarrollo): se importa icono a icono desde src/icons/lucide.js
  it.each(sourceFiles.map((file) => [file.replace(SRC, 'src')]))('%s does not import the whole lucide package', (relative) => {
    const content = readFileSync(join(SRC, '..', relative), 'utf8');

    expect(content).not.toMatch(/^\s*import[^;]*from\s+['"]lucide['"]/m);
    expect(content).not.toMatch(/^\s*export[^;]*from\s+['"]lucide['"]/m);
  });

  it('maps every icon in src/icons/lucide.js to the same icon as the package', async () => {
    const local = await import('../src/icons/lucide.js');
    const all = await import('lucide');

    for (const name of Object.keys(local)) expect(local[name], name).toEqual(all[name]);
  });
});
