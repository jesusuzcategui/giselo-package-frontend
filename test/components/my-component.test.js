// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { ContextProvider } from '@lit/context';
import { apiContext } from '../../src/services/api-context.js';
import { ApiError } from '../../src/services/api-error.js';
import '../../src/my-component.js';

// Monta <my-component> dentro de un contenedor que provee un ApiService falso,
// igual que lo haría <app-container> pero sin red.
function mount(api) {
  const host = document.createElement('div');
  new ContextProvider(host, { context: apiContext, initialValue: api });

  const el = document.createElement('my-component');
  host.append(el);
  document.body.append(host);

  return el;
}

function query(el, selector) {
  return el.shadowRoot.querySelector(selector);
}

describe('<my-component>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('requests /health with an AbortSignal and shows a skeleton while pending', async () => {
    const api = { get: vi.fn(() => new Promise(() => {})) }; // promesa que nunca termina
    const el = mount(api);

    await el.updateComplete;

    expect(api.get).toHaveBeenCalledWith('/health', { signal: expect.anything() });
    expect(query(el, 'ui-skeleton')).not.toBeNull();
  });

  it('replaces the skeleton with the connected message when the API responds', async () => {
    const api = { get: vi.fn().mockResolvedValue({ ok: true }) };
    const el = mount(api);

    await vi.waitFor(() => expect(query(el, '.status.ok')).not.toBeNull());

    expect(query(el, '.status.ok').textContent).toContain('API conectada');
    expect(query(el, 'ui-skeleton')).toBeNull();
  });

  it('does not report a connection when the response is not { ok: true } (e.g. the app HTML)', async () => {
    const api = { get: vi.fn().mockResolvedValue('<!doctype html><html></html>') };
    const el = mount(api);

    await vi.waitFor(() => expect(query(el, '.status.error')).not.toBeNull());

    expect(query(el, '.status.error').textContent).toContain('API no disponible: respuesta inesperada');
    expect(query(el, '.status.ok')).toBeNull();
  });

  it('replaces the skeleton with the error message when the API fails', async () => {
    const api = { get: vi.fn().mockRejectedValue(new ApiError('Network error', 0)) };
    const el = mount(api);

    await vi.waitFor(() => expect(query(el, '.status.error')).not.toBeNull());

    expect(query(el, '.status.error').textContent).toContain('API no disponible: Network error');
    expect(query(el, 'ui-skeleton')).toBeNull();
  });

  // El estado llega después de la petición: sin una región viva, el lector de pantalla no lo anuncia
  it('announces the status in a live region', async () => {
    const api = { get: vi.fn().mockResolvedValue({ ok: true }) };
    const el = mount(api);

    await vi.waitFor(() => expect(query(el, '.status.ok')).not.toBeNull());

    expect(query(el, '[role="status"]').contains(query(el, '.status.ok'))).toBe(true);
  });
});
