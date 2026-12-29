// La capa de Astro: tipos generados al día, una integración que inyecta lo que debe y un ejemplo que consume el paquete.
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CATALOG } from '../site/catalog.en.js';
import giseloPackageFrontend from '../astro/integration.js';

const ROOT = join(import.meta.dirname, '..');
const EXAMPLE = join(ROOT, 'astro', 'example');
const tags = CATALOG.flatMap((group) => group.components.map((entry) => entry.tag));

describe('astro/types.d.ts', () => {
  const types = readFileSync(join(ROOT, 'astro', 'types.d.ts'), 'utf8');

  it.each(tags)('declares the attributes of <%s>', (tag) => {
    expect(types).toContain(`'${tag}':`);
  });

  // Astro solo escribe atributos: las propiedades con datos van en JSON
  it('declares the JSON attributes as strings', () => {
    expect(types).toMatch(/'options'\?: string;/);
    expect(types).toMatch(/'icon'\?: string;/);
  });

  it('accepts children, data-* and aria-*', () => {
    expect(types).toContain('children?: unknown;');
    expect(types).toContain('[key: `data-${string}`]: string | undefined;');
    expect(types).toContain('[key: `aria-${string}`]: string | undefined;');
  });

  // Si se cambia un componente o el catálogo sin regenerar los tipos, las plantillas dejarían de tipar bien
  it('is up to date with the source', () => {
    const out = join(mkdtempSync(join(tmpdir(), 'astro-')), 'types.d.ts');

    execFileSync('node', [join(ROOT, 'scripts', 'generate-astro-types.mjs'), out], { cwd: ROOT });

    expect(readFileSync(out, 'utf8')).toBe(types);
  }, 30_000);
});

describe('astro/integration.js', () => {
  function setup(options) {
    const injected = [];
    const integration = giseloPackageFrontend(options);
    integration.hooks['astro:config:setup']({ injectScript: (stage, content) => injected.push({ stage, content }) });
    return { name: integration.name, injected };
  }

  const pageScript = (injected) => injected.find((entry) => entry.stage === 'page')?.content ?? '';
  const inlineScripts = (injected) => injected.filter((entry) => entry.stage === 'head-inline').map((entry) => entry.content).join('\n');

  it('injects the base styles, the package and the theme script', () => {
    const { name, injected } = setup({ theme: 'latte' });

    expect(name).toBe('@jesusuzcategui/giselo-package-frontend');
    expect(pageScript(injected)).toContain("import '@jesusuzcategui/giselo-package-frontend';");
    expect(inlineScripts(injected)).toContain('--ui-radius'); // tokens.css
    expect(inlineScripts(injected)).toContain('data-theme'); // themes.css
    expect(inlineScripts(injected)).toContain('dataset.theme'); // el script del tema
  });

  it('registers the default icons only when asked', () => {
    expect(pageScript(setup().injected)).not.toContain('/icons');
    expect(pageScript(setup({ icons: true }).injected)).toContain("import '@jesusuzcategui/giselo-package-frontend/icons';");
  });

  it('injects nothing when everything is turned off', () => {
    expect(setup({ styles: false, script: false }).injected).toEqual([]);
  });
});

describe('package.json', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

  it('exports the Astro integration and its types', () => {
    expect(pkg.exports['./astro']).toEqual({ types: './astro/integration.d.ts', default: './astro/integration.js' });
    expect(pkg.exports['./astro/types']).toBe('./astro/types.d.ts');
  });

  it('ships the Astro layer', () => {
    for (const file of ['astro/integration.js', 'astro/integration.d.ts', 'astro/types.d.ts']) {
      expect(pkg.files, file).toContain(file);
      expect(existsSync(join(ROOT, file)), file).toBe(true);
    }
  });
});

describe('astro/example', () => {
  it('is an Astro project that consumes the package from the repository', () => {
    const pkg = JSON.parse(readFileSync(join(EXAMPLE, 'package.json'), 'utf8'));

    expect(pkg.dependencies['@jesusuzcategui/giselo-package-frontend']).toBe('file:../..');
    expect(pkg.dependencies.astro).toBeDefined();
    expect(pkg.dependencies.lit).toBeDefined();
    expect(pkg.dependencies['@lit/context']).toBeDefined();
  });

  it('uses the integration and the generated types', () => {
    expect(readFileSync(join(EXAMPLE, 'astro.config.mjs'), 'utf8')).toContain('giseloPackageFrontend(');
    expect(readFileSync(join(EXAMPLE, 'src', 'env.d.ts'), 'utf8')).toContain('@jesusuzcategui/giselo-package-frontend/astro/types');
  });

  it('has an about page that imports only what it uses', () => {
    const page = readFileSync(join(EXAMPLE, 'src', 'pages', 'about.astro'), 'utf8');

    // Rutas profundas: nada de la entrada principal (que registraría los 24 componentes)
    expect(page).not.toMatch(/from '@jesusuzcategui\/giselo-package-frontend';/);
    expect(page).toContain("import '@jesusuzcategui/giselo-package-frontend/components/atoms/ui-heading.js';");
    expect(page).toContain("import '@jesusuzcategui/giselo-package-frontend/components/organisms/ui-notification.js';");
    expect(page).toContain('registerIcons'); // un solo icono, no el conjunto por defecto
    expect(page).toContain('customElements.get'); // la página comprueba qué se registró
  });

  it('lets each page register what it needs (script: false)', () => {
    expect(readFileSync(join(EXAMPLE, 'astro.config.mjs'), 'utf8')).toContain('script: false');
    expect(readFileSync(join(EXAMPLE, 'src', 'pages', 'index.astro'), 'utf8')).toContain("import '@jesusuzcategui/giselo-package-frontend';");
  });

  it('shows JSON attributes, named slots and a script for events', () => {
    const page = readFileSync(join(EXAMPLE, 'src', 'pages', 'index.astro'), 'utf8');

    expect(page).toContain('options={JSON.stringify(countries)}');
    expect(page).toContain('icon={JSON.stringify(closeIcon)}');
    expect(page).toContain('slot="header"');
    expect(page).toContain('data-ui-toggle="astro-modal"');
    expect(page).toMatch(/<script>[\s\S]*validateForm/);
  });
});
