export class AppError extends Error {
  constructor(
    msg: string,
    public status = 500
  ) {
    super(msg);
    this.name = this.constructor.name;
  }
}

export class NotFoundError extends AppError {
  constructor(msg = 'Recurso não encontrado') {
    super(msg, 404);
  }
}

export class BadRequestError extends AppError {
  constructor(msg = 'Requisição inválida') {
    super(msg, 400);
  }
}

export class UnauthorizedError extends AppError {
  constructor(msg = 'Não autorizado') {
    super(msg, 401);
  }
}
