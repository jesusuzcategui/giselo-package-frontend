// @vitest-environment happy-dom
// happy-dom no calcula layouts: aquí se prueba la API y el CSS generado.
// El reparto real de columnas se verificó en Chromium.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { UiGrid, BREAKPOINTS, MAX_COLUMNS, TOTAL_SPANS } from '../../../src/components/layout/ui-grid.js';
import '../../../src/components/layout/ui-container.js';

const gridCss = UiGrid.styles.cssText;

async function mount(markup) {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild;
  await el.updateComplete;
  return el;
}

describe('<ui-container>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('defaults to the default size without flush', async () => {
    const el = await mount('<ui-container>Contenido</ui-container>');

    expect(el.getAttribute('size')).toBe('default');
    expect(el.hasAttribute('flush')).toBe(false);
    expect(el.shadowRoot.querySelector('slot')).not.toBeNull();
  });

  it('reflects size and flush so the styles can apply', async () => {
    const el = await mount('<ui-container></ui-container>');
    el.size = 'full';
    el.flush = true;
    await el.updateComplete;

    expect(el.getAttribute('size')).toBe('full');
    expect(el.hasAttribute('flush')).toBe(true);
  });

  it('does not throw if its module is evaluated twice (HMR, duplicate chunks)', async () => {
    vi.resetModules();

    await expect(import('../../../src/components/layout/ui-container.js')).resolves.toBeDefined();
  });
});

describe('<ui-grid>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('defaults to the medium gap', async () => {
    const el = await mount('<ui-grid></ui-grid>');

    expect(el.getAttribute('gap')).toBe('medium');
  });

  it('uses a 12 column template by default', () => {
    expect(gridCss).toContain(`grid-template-columns: repeat(${TOTAL_SPANS}, minmax(0, 1fr))`);
  });

  it.each(BREAKPOINTS.filter(([, width]) => width))('generates the %s breakpoint at %ipx', (suffix, width) => {
    const media = gridCss.slice(gridCss.indexOf(`@media (min-width: ${width}px)`));

    expect(media).toContain(`:host([columns-${suffix}='${MAX_COLUMNS}'])`);
    expect(media).toContain(`::slotted([span-${suffix}='${TOTAL_SPANS}'])`);
  });

  it('generates base rules for every column count and span', () => {
    for (let n = 1; n <= MAX_COLUMNS; n++) {
      expect(gridCss).toContain(`:host([columns='${n}']) { grid-template-columns: repeat(${n}, minmax(0, 1fr)); }`);
    }
    for (let n = 1; n <= TOTAL_SPANS; n++) {
      expect(gridCss).toContain(`:host ::slotted([span='${n}']) { grid-column: span ${n}; }`);
    }
  });

  it('orders breakpoints from small to large so larger screens win', () => {
    const positions = BREAKPOINTS.filter(([, width]) => width).map(([, width]) =>
      gridCss.indexOf(`@media (min-width: ${width}px)`),
    );

    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('activates the columns shortcut only for valid values (1…6)', () => {
    const shortcut = gridCss.match(/:host\(:is\(([^)]*)\)\) ::slotted\(\*\) \{\s*grid-column: auto;/)[1];
    const values = [...shortcut.matchAll(/\[columns(?:-[a-z]+)?='(\d+)'\]/g)].map((m) => m[1]);

    expect(new Set(values)).toEqual(new Set(['1', '2', '3', '4', '5', '6']));
    expect(shortcut).not.toContain('[columns],'); // la sola presencia del atributo no basta
  });

  // Con el atajo, cada hijo ocupa una celda: la regla va después de las de span (misma especificidad)
  it('lets the columns shortcut win over child spans', () => {
    expect(gridCss.indexOf('grid-column: auto')).toBeGreaterThan(gridCss.lastIndexOf('grid-column: span 12; }'));
  });
});
