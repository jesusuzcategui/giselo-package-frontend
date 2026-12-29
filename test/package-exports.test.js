// El paquete: lo que expone `package.json` debe existir, y la entrada debe registrar los componentes.
import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

// 24 componentes (11 átomos, 5 moléculas, 6 organismos y 2 de layout) más la pila de notificaciones
const TAGS = [
  'ui-button',
  'ui-checkbox',
  'ui-display',
  'ui-heading',
  'ui-icon',
  'ui-image',
  'ui-input',
  'ui-radio',
  'ui-skeleton',
  'ui-switch',
  'ui-text',
  'ui-container',
  'ui-grid',
  'ui-code-block',
  'ui-navbar-item',
  'ui-radio-group',
  'ui-select',
  'ui-skeleton-group',
  'ui-card',
  'ui-carousel',
  'ui-drawer',
  'ui-modal',
  'ui-navbar',
  'ui-notification',
  'ui-notification-stack',
];

describe('package.json', () => {
  it('is an ESM package named @jesusuzcategui/giselo-package-frontend', () => {
    expect(pkg.name).toBe('@jesusuzcategui/giselo-package-frontend');
    expect(pkg.type).toBe('module');
    // No se publica en ningún registro: "private" evita un npm publish accidental.
    // Instalar desde git (npm install github:…) no se ve afectado.
    expect(pkg.private).toBe(true);
    expect(pkg.publishConfig).toBeUndefined();
  });

  it('declares its version, author, homepage and repository', () => {
    expect(pkg.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(pkg.author).toMatchObject({ name: expect.any(String), url: 'https://jesusuzcategui.com' });
    expect(pkg.homepage).toBe('https://jesusuzcategui.github.io/giselo-package-frontend/');
    expect(pkg.repository.url).toContain('jesusuzcategui/giselo-package-frontend');
  });

  it('is MIT licensed, with the license file in the repository', () => {
    expect(pkg.license).toBe('MIT');
    expect(readFileSync(join(ROOT, 'LICENSE'), 'utf8')).toMatch(/^MIT License\n\nCopyright \(c\) \d{4} /);
  });

  it('keeps Lit as a peer dependency (one single Lit instance per app)', () => {
    expect(pkg.peerDependencies).toHaveProperty('lit');
    expect(pkg.dependencies).not.toHaveProperty('lit');
  });

  // Cada ruta de `exports` debe apuntar a algo que existe: un archivo, o el directorio de un comodín.
  // Una entrada puede ser condicional ({ types, default }): se comprueban todas sus rutas.
  it.each(Object.entries(pkg.exports))('exports %s → %s', (_subpath, target) => {
    for (const file of typeof target === 'string' ? [target] : Object.values(target)) {
      const path = join(ROOT, file);

      expect(existsSync(file.endsWith('*') ? join(path, '..') : path), `${file} no existe`).toBe(true);
    }
  });

  it('ships the source it exports', () => {
    expect(pkg.files).toContain('src');
  });
});

describe('src/index.js', () => {
  let api;

  beforeAll(async () => {
    api = await import('../src/index.js');
  });

  it.each(TAGS)('registers <%s>', (tag) => {
    expect(customElements.get(tag)).toBeTypeOf('function');
  });

  it('exports the classes, the services and the utilities', () => {
    for (const name of [
      'UiButton',
      'UiModal',
      'UiNotificationStack',
      'DialogBase',
      'DragScroll',
      'ApiService',
      'ApiError',
      'apiContext',
      'openModal',
      'confirmModal',
      'alertModal',
      'notify',
      'closeAll',
      'setTheme',
      'registerIcons',
      'validateForm',
      'baseStyles',
      'responsiveCss',
      'escape',
    ]) {
      expect(api[name], name).toBeDefined();
    }
  });

  // El conjunto de iconos por defecto pesa: se carga a propósito con `import '@jesusuzcategui/giselo-package-frontend/icons'`
  it('does not register the default icon set', () => {
    expect(api.iconNames()).toEqual([]);
  });
});
