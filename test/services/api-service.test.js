import { describe, it, expect, vi, afterEach } from 'vitest';
import axios from 'axios';
import { ApiService } from '../../src/services/api-service.js';
import { ApiError } from '../../src/services/api-error.js';

// Cliente HTTP falso: reemplaza a la instancia de axios
function createHttp() {
  return { request: vi.fn() };
}

describe('ApiService base URL', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('uses /api when nothing is configured', () => {
    vi.stubEnv('VITE_API_URL', '');
    const create = vi.spyOn(axios, 'create');
    new ApiService();
    expect(create).toHaveBeenCalledWith({ baseURL: '/api' });
  });

  it('uses VITE_API_URL when it is set', () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.com');
    const create = vi.spyOn(axios, 'create');
    new ApiService();
    expect(create).toHaveBeenCalledWith({ baseURL: 'https://api.example.com' });
  });

  it('the baseURL option wins over VITE_API_URL', () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.com');
    const create = vi.spyOn(axios, 'create');
    new ApiService({ baseURL: 'http://localhost:8080' });
    expect(create).toHaveBeenCalledWith({ baseURL: 'http://localhost:8080' });
  });
});

describe('ApiService', () => {
  it('get() sends a GET request and resolves with the response data', async () => {
    const http = createHttp();
    http.request.mockResolvedValue({ status: 200, data: { ok: true } });
    const api = new ApiService({ http });

    const data = await api.get('/health');

    expect(http.request).toHaveBeenCalledWith({ method: 'GET', url: '/health' });
    expect(data).toEqual({ ok: true });
  });

  it('post() sends the body as data', async () => {
    const http = createHttp();
    http.request.mockResolvedValue({ status: 201, data: { ok: true, id: '1' } });
    const api = new ApiService({ http });

    await api.post('/tasks', { title: 'Aprender tests' });

    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      url: '/tasks',
      data: { title: 'Aprender tests' },
    });
  });

  it('put() sends the body as data', async () => {
    const http = createHttp();
    http.request.mockResolvedValue({ status: 200, data: { ok: true } });
    const api = new ApiService({ http });

    await api.put('/tasks/1', { title: 'Editado' });

    expect(http.request).toHaveBeenCalledWith({
      method: 'PUT',
      url: '/tasks/1',
      data: { title: 'Editado' },
    });
  });

  it('delete() sends a DELETE request', async () => {
    const http = createHttp();
    http.request.mockResolvedValue({ status: 200, data: { ok: true } });
    const api = new ApiService({ http });

    await api.delete('/tasks/1');

    expect(http.request).toHaveBeenCalledWith({ method: 'DELETE', url: '/tasks/1' });
  });

  it('passes extra config (like an AbortSignal) to the HTTP client', async () => {
    const http = createHttp();
    http.request.mockResolvedValue({ status: 200, data: { ok: true } });
    const api = new ApiService({ http });
    const { signal } = new AbortController();

    await api.get('/health', { signal });

    expect(http.request).toHaveBeenCalledWith({ method: 'GET', url: '/health', signal });
  });

  it('resolves several requests in parallel with Promise.all', async () => {
    const http = createHttp();
    http.request.mockImplementation(({ url }) => Promise.resolve({ status: 200, data: { url } }));
    const api = new ApiService({ http });

    const [health, tasks] = await Promise.all([api.get('/health'), api.get('/tasks')]);

    expect(health).toEqual({ url: '/health' });
    expect(tasks).toEqual({ url: '/tasks' });
  });

  it('rejects with ApiError using the server message and status', async () => {
    const http = createHttp();
    http.request.mockRejectedValue({
      response: { status: 500, data: { ok: false, error: 'Could not connect to database' } },
    });
    const api = new ApiService({ http });

    // Garantiza que los expect del catch se ejecuten: si la promesa resolviera, el test fallaría
    expect.assertions(3);

    try {
      await api.get('/firebase-test');
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect(error.message).toBe('Could not connect to database');
      expect(error.status).toBe(500);
    }
  });

  it('rejects with a generic ApiError when the response has no message', async () => {
    const http = createHttp();
    http.request.mockRejectedValue({ response: { status: 502, data: '<h1>Bad Gateway</h1>' } });
    const api = new ApiService({ http });

    await expect(api.get('/health')).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Unexpected error',
      status: 502,
    });
  });

  it('rejects with ApiError status 0 on network failure', async () => {
    const http = createHttp();
    http.request.mockRejectedValue(new Error('Network Error'));
    const api = new ApiService({ http });

    await expect(api.get('/health')).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Network error',
      status: 0,
    });
  });

  it('rejects with ApiError when the request is canceled', async () => {
    const http = createHttp();
    http.request.mockRejectedValue(new axios.CanceledError());
    const api = new ApiService({ http });

    await expect(api.get('/health')).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Request canceled',
      status: 0,
    });
  });

  it('keeps the original error as cause', async () => {
    const http = createHttp();
    const original = { response: { status: 500, data: { error: 'Fallo' } } };
    http.request.mockRejectedValue(original);
    const api = new ApiService({ http });

    await expect(api.get('/health')).rejects.toMatchObject({ message: 'Fallo', cause: original });
  });

  // Un error que no sea texto (o vacío) no puede ser el mensaje: "[object Object]" o "" no dicen nada
  it.each([{ error: { code: 7 } }, { error: '' }, { error: 42 }])('falls back to a generic message for %j', async (data) => {
    const http = createHttp();
    http.request.mockRejectedValue({ response: { status: 400, data } });
    const api = new ApiService({ http });

    await expect(api.get('/health')).rejects.toMatchObject({ message: 'Unexpected error', status: 400 });
  });
});
