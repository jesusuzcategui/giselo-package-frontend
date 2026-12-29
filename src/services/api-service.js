import axios from 'axios';
import { ApiError } from './api-error.js';

export class ApiService {
  #http;

  // URL base: la opción `baseURL`, si no la variable de entorno VITE_API_URL (p. ej. el backend
  // de una app Tauri o móvil) y, por defecto, '/api' (mismo origen).
  // `import.meta.env?.`: fuera de Vite (Node, tests sin transformar) no existe y sería un TypeError.
  constructor({
    baseURL = import.meta.env?.VITE_API_URL || '/api',
    http = axios.create({ baseURL }),
  } = {}) {
    this.#http = http;
  }

  // `config` es opcional y se pasa tal cual a axios (p. ej. { signal } para cancelar)
  get(url, config) {
    return this.#request({ ...config, method: 'GET', url });
  }

  post(url, data, config) {
    return this.#request({ ...config, method: 'POST', url, data });
  }

  put(url, data, config) {
    return this.#request({ ...config, method: 'PUT', url, data });
  }

  delete(url, config) {
    return this.#request({ ...config, method: 'DELETE', url });
  }

  async #request(config) {
    try {
      const response = await this.#http.request(config);
      return response.data;
    } catch (error) {
      throw ApiService.#toApiError(error);
    }
  }

  static #toApiError(error) {
    // `cause`: el error original se conserva para poder depurar
    if (axios.isCancel(error)) {
      return new ApiError('Request canceled', 0, { cause: error });
    }

    // Sin `response`: axios no recibió respuesta (sin conexión, servidor caído...)
    if (!error.response) {
      return new ApiError('Network error', 0, { cause: error });
    }

    const { status, data } = error.response;
    // El mensaje del servidor solo vale si es texto no vacío: un objeto daría "[object Object]"
    const message = typeof data?.error === 'string' && data.error ? data.error : 'Unexpected error';
    return new ApiError(message, status, { cause: error });
  }
}
