// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import '../../../src/components/organisms/ui-card.js';

async function mount(markup) {
  document.body.innerHTML = markup;
  const el = document.querySelector('ui-card');
  await el.updateComplete;
  return el;
}

const section = (el, name) => el.shadowRoot.querySelector(`.${name}`);

describe('<ui-card>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('has default variant and size', async () => {
    const el = await mount('<ui-card>Cuerpo</ui-card>');

    expect(el.getAttribute('variant')).toBe('default');
    expect(el.getAttribute('size')).toBe('default');
  });

  it('hides media, header and footer when they have no content', async () => {
    const el = await mount('<ui-card>Solo cuerpo</ui-card>');

    expect(section(el, 'media').hidden).toBe(true);
    expect(section(el, 'header').hidden).toBe(true);
    expect(section(el, 'footer').hidden).toBe(true);
    expect(section(el, 'body').hidden).toBe(false);
  });

  it('shows each section when it receives content', async () => {
    const el = await mount(`
      <ui-card>
        <img slot="media" src="/a.jpg" alt="" />
        <h3 slot="header">Título</h3>
        Cuerpo
        <div slot="footer">Acciones</div>
      </ui-card>
    `);

    expect(section(el, 'media').hidden).toBe(false);
    expect(section(el, 'header').hidden).toBe(false);
    expect(section(el, 'footer').hidden).toBe(false);
  });

  it('shows a section added after the first render', async () => {
    const el = await mount('<ui-card>Cuerpo</ui-card>');
    const footer = document.createElement('div');
    footer.slot = 'footer';

    el.append(footer);
    el.requestUpdate(); // en el navegador lo dispara el evento slotchange
    await el.updateComplete;

    expect(section(el, 'footer').hidden).toBe(false);
  });
});

describe('<ui-card> colored variants', () => {
  it('uses solid text colors on the fill (transparency lost contrast in some themes)', async () => {
    const { UiCard } = await import('../../../src/components/organisms/ui-card.js');
    const css = UiCard.styles.map((s) => s.cssText).join('\n');

    expect(css).toContain('--ui-text-muted: var(--_on);');
    expect(css).not.toMatch(/--ui-text-muted: color-mix\(in srgb, var\(--_on\) \d+%, transparent\)/);
  });

  it('highlights on hover and also when the focus is inside (keyboard)', async () => {
    const { UiCard } = await import('../../../src/components/organisms/ui-card.js');
    const css = UiCard.styles.map((s) => s.cssText).join('\n');

    expect(css).toContain(':host([hover]:is(:hover, :focus-within))');
    expect(css).toContain(":host([hover]:is([variant='primary'], [variant='secondary']):is(:hover, :focus-within))");
  });
});
