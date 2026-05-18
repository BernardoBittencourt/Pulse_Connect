class AppError extends Error {
  constructor(msg, status = 500) {
    super(msg);
    this.name = this.constructor.name;
    this.status = status;
  }
}

class NotFoundError extends AppError {
  constructor(msg = 'Recurso não encontrado') {
    super(msg, 404);
  }
}

class BadRequestError extends AppError {
  constructor(msg = 'Requisição inválida') {
    super(msg, 400);
  }
}

class UnauthorizedError extends AppError {
  constructor(msg = 'Não autorizado') {
    super(msg, 401);
  }
}

module.exports = { AppError, NotFoundError, BadRequestError, UnauthorizedError };
