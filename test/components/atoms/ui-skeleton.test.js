// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import { UiSkeleton, VARIANTS, MAX_LINES } from '../../../src/components/atoms/ui-skeleton.js';

async function mount(attributes = '') {
  document.body.innerHTML = `<ui-skeleton ${attributes}></ui-skeleton>`;
  const el = document.querySelector('ui-skeleton');
  await el.updateComplete;
  return el;
}

const bones = (el) => [...el.shadowRoot.querySelectorAll('.bone')];

describe('<ui-skeleton>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is hidden from screen readers because it is decorative', async () => {
    const el = await mount();

    expect(el.getAttribute('aria-hidden')).toBe('true');
  });

  it('is a single text line by default (as before: width set from outside)', async () => {
    const el = await mount('style="width: 40%"');

    expect(el.getAttribute('variant')).toBe('text');
    expect(bones(el)).toHaveLength(1);
    expect(bones(el)[0].classList.contains('line')).toBe(true);
  });

  it('draws a paragraph with lines, the last one shorter', async () => {
    const el = await mount('lines="3"');
    const widths = bones(el).map((bone) => bone.style.width);

    expect(widths).toEqual(['100%', '100%', '60%']);
  });

  it('makes every line as tall as a real line of text (no jump when the content arrives)', () => {
    const css = UiSkeleton.styles.map((s) => s.cssText).join('\n');

    expect(css).toMatch(/\.line \{[^}]*height: calc\(var\(--ui-font-size\) \* var\(--ui-line-height\)\)/);
  });

  it.each(['0', '-2', 'abc'])('falls back to one line for lines="%s"', async (lines) => {
    const el = await mount(`lines="${lines}"`);

    expect(bones(el)).toHaveLength(1);
  });

  it.each(['1000000', 'Infinity'])('caps lines="%s" so the page does not freeze', async (lines) => {
    const el = await mount(`lines="${lines}"`);

    expect(bones(el)).toHaveLength(MAX_LINES);
  });

  it.each(['abc', '-5'])('falls back to the default size for size="%s"', async (size) => {
    const el = await mount(`variant="circle" size="${size}"`);
    const [bone] = bones(el);

    expect([bone.style.width, bone.style.height]).toEqual(['48px', '48px']);
  });

  it('draws an image with its ratio (16:9 by default) and a faint image icon', async () => {
    const byDefault = await mount('variant="image"');
    expect(bones(byDefault)[0].style.aspectRatio).toBe('16 / 9');
    expect(byDefault.shadowRoot.querySelector('ui-icon')).not.toBeNull();

    const square = await mount('variant="image" ratio="1:1"');
    expect(bones(square)[0].style.aspectRatio).toBe('1 / 1');
  });

  it('draws a circle of the given size (clipped, without border-radius)', async () => {
    const el = await mount('variant="circle" size="64"');
    const [bone] = bones(el);

    expect(bone.classList.contains('circle')).toBe(true);
    expect([bone.style.width, bone.style.height]).toEqual(['64px', '64px']);
    expect(UiSkeleton.styles.map((s) => s.cssText).join('\n')).toContain('clip-path: circle(closest-side)');
  });

  it('draws a button and an input (label + field) with the control sizes', async () => {
    const button = await mount('variant="button"');
    expect(bones(button).map((b) => b.className)).toEqual(['bone button']);

    const input = await mount('variant="input"');
    expect(bones(input).map((b) => b.className)).toEqual(['bone label', 'bone field']);
    expect(UiSkeleton.styles.map((s) => s.cssText).join('\n')).toMatch(/\.field \{\s*height: var\(--ui-control-height\)/);
  });

  it('supports every documented variant', () => {
    expect(VARIANTS).toEqual(['text', 'heading', 'image', 'circle', 'button', 'input']);
  });

  it('stops pulsing with reduced motion', () => {
    expect(UiSkeleton.styles.map((s) => s.cssText).join('\n')).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*:host\s*\{\s*animation: none/);
  });
});
