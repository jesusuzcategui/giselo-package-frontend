// @vitest-environment happy-dom
// El fake de ElementInternals debe comportarse como el del navegador en lo que los componentes apoyan:
// un mensaje sin ningún flag, customError sin mensaje o la falta de ancla son errores.
import { describe, it, expect } from 'vitest';
import { FakeElementInternals, internalsOf } from './element-internals.js';

describe('FakeElementInternals', () => {
  const anchor = () => document.createElement('span');

  it('starts with every validity flag false', () => {
    const { validity } = new FakeElementInternals(document.createElement('div'));

    expect(validity).toEqual({
      valueMissing: false,
      typeMismatch: false,
      patternMismatch: false,
      tooLong: false,
      tooShort: false,
      rangeUnderflow: false,
      rangeOverflow: false,
      stepMismatch: false,
      badInput: false,
      customError: false,
      valid: true,
    });
  });

  it('accepts a plain object of flags as well as a native ValidityState', () => {
    const internals = new FakeElementInternals(document.createElement('div'));
    const input = document.createElement('input');

    internals.setValidity({ valueMissing: true }, 'Falta', input);
    expect(internals.validity).toMatchObject({ valueMissing: true, valid: false });
    expect(internals.validationMessage).toBe('Falta');
    expect(internals.anchor).toBe(input);

    internals.setValidity(input.validity, '', input); // sus flags son getters: todos a false
    expect(internals.validity.valid).toBe(true);
    expect(internals.validationMessage).toBe('');
    expect(internals.anchor).toBeNull();
  });

  it('rejects what the browser rejects', () => {
    const internals = new FakeElementInternals(document.createElement('div'));
    const element = anchor();

    expect(() => internals.setValidity({}, 'Mensaje sin ningún flag')).toThrow(TypeError);
    expect(() => internals.setValidity({ valueMissing: true }, 'Falta')).toThrow(TypeError); // sin ancla
    expect(() => internals.setValidity({ customError: true }, '', element)).toThrow(TypeError);
  });

  it('does not leak an enumerable property on the host', () => {
    const host = document.createElement('div');

    const internals = host.attachInternals();

    expect(internals).toBeInstanceOf(FakeElementInternals);
    expect(internalsOf(host)).toBe(internals);
    expect(Object.keys(host)).toEqual([]);
  });
});
