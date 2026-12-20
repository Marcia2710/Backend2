export default class CustomError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }

  static badRequest(message = 'Datos inválidos') {
    return new CustomError(message, 400);
  }

  static unauthorized(message = 'No autenticado') {
    return new CustomError(message, 401);
  }

  static forbidden(message = 'No tenés permisos para realizar esta acción') {
    return new CustomError(message, 403);
  }

  static notFound(message = 'Recurso no encontrado') {
    return new CustomError(message, 404);
  }

  static conflict(message = 'Conflicto con el estado actual del recurso') {
    return new CustomError(message, 409);
  }
}
