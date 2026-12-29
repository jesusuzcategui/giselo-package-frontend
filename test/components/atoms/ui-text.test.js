// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import '../../../src/components/atoms/ui-text.js';

describe('<ui-text>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders a paragraph with the default variant', async () => {
    const el = document.createElement('ui-text');
    document.body.append(el);
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('p.text')).not.toBeNull();
    expect(el.getAttribute('variant')).toBe('default');
  });

  it('reflects the variant so the styles can apply', async () => {
    const el = document.createElement('ui-text');
    el.variant = 'lead';
    document.body.append(el);
    await el.updateComplete;

    expect(el.getAttribute('variant')).toBe('lead');
  });
});
