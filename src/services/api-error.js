export class ApiError extends Error {
  constructor(message, status, options) {
    super(message, options); // options.cause: el error original (p. ej. el de axios)
    this.name = 'ApiError';
    this.status = status;
  }
}
