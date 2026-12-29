// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import { UiImage, toAspectRatio } from '../../../src/components/atoms/ui-image.js';

async function mount(markup) {
  document.body.innerHTML = markup;
  const el = document.querySelector('ui-image');
  await el.updateComplete;
  return el;
}

const part = (el, selector) => el.shadowRoot.querySelector(selector);

describe('toAspectRatio', () => {
  it.each([
    ['16:9', '16 / 9'],
    ['4/3', '4 / 3'],
    [' 1 : 1 ', '1 / 1'],
    ['2.35:1', '2.35 / 1'],
  ])('converts "%s" into "%s"', (input, expected) => {
    expect(toAspectRatio(input)).toBe(expected);
  });

  it.each([undefined, null, '', 'auto', '16x9', ':9', 'abc'])('ignores %s (original proportion)', (input) => {
    expect(toAspectRatio(input)).toBeUndefined();
  });
});

describe('<ui-image>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders the image lazily with its alt text', async () => {
    const el = await mount('<ui-image src="/a.jpg" alt="Montañas"></ui-image>');
    const img = part(el, 'img');

    expect(img.getAttribute('src')).toBe('/a.jpg');
    expect(img.getAttribute('alt')).toBe('Montañas');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('renders an empty alt (decorative) when none is given', async () => {
    const el = await mount('<ui-image src="/a.jpg"></ui-image>');

    expect(part(el, 'img').getAttribute('alt')).toBe('');
  });

  it('applies the aspect ratio to the frame', async () => {
    const el = await mount('<ui-image src="/a.jpg" ratio="16:9"></ui-image>');

    expect(part(el, '.frame').style.aspectRatio).toBe('16 / 9');
  });

  // Sin overlay el contenido se sigue viendo (sobre la imagen, sin oscurecer): no desaparece
  it('renders its content over the image, with or without an overlay', async () => {
    const plain = await mount('<ui-image src="/a.jpg"><h3>Título</h3></ui-image>');
    expect(part(plain, '.overlay slot')).not.toBeNull();
    expect(part(plain, '.overlay slot').assignedElements()).toEqual([plain.querySelector('h3')]);

    const withOverlay = await mount('<ui-image src="/a.jpg" overlay="gradient"><h3>Título</h3></ui-image>');
    expect(part(withOverlay, '.overlay slot')).not.toBeNull();
  });

  it('makes every text token light over the image (also meta text)', () => {
    const overlay = UiImage.styles.map((style) => style.cssText).join('\n').match(/\.overlay \{([^}]*)\}/)[1];

    for (const token of ['--ui-text', '--ui-text-muted', '--ui-text-subtle']) {
      expect(overlay).toMatch(new RegExp(`${token}: [^;]*--ui-text-on-dark`));
    }
  });

  it('shows the caption only when there is one', async () => {
    const plain = await mount('<ui-image src="/a.jpg"></ui-image>');
    expect(part(plain, '.caption').hidden).toBe(true);

    const captioned = await mount('<ui-image src="/a.jpg"><span slot="caption">Pie</span></ui-image>');
    expect(part(captioned, '.caption').hidden).toBe(false);
  });

  it('reflects shape so the clip-path can apply', async () => {
    const el = await mount('<ui-image src="/a.jpg" shape="circle"></ui-image>');

    expect(el.getAttribute('shape')).toBe('circle');
  });

  it('marks the frame as failed when the image cannot load, and resets on a new src', async () => {
    const el = await mount('<ui-image src="/no-existe.jpg"></ui-image>');

    part(el, 'img').dispatchEvent(new Event('error'));
    await el.updateComplete;
    expect(part(el, '.frame').classList.contains('failed')).toBe(true);

    el.src = '/otra.jpg';
    await el.updateComplete;
    expect(part(el, '.frame').classList.contains('failed')).toBe(false);
  });
});
