export type HttpStatusCode = 200 | 201 | 400 | 401 | 403 | 404 | 409;

export class NestHttpException extends Error {
  readonly statusCode: HttpStatusCode;
  readonly errorCode: string;

  constructor(statusCode: HttpStatusCode, message: string, errorCode: string) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.errorCode = errorCode;
  }
}

export class BadRequestException extends NestHttpException {
  constructor(message: string, errorCode = 'BAD_REQUEST') {
    super(400, message, errorCode);
  }
}

export class UnauthorizedException extends NestHttpException {
  constructor(message: string, errorCode = 'UNAUTHORIZED') {
    super(401, message, errorCode);
  }
}

export class ForbiddenException extends NestHttpException {
  constructor(message: string, errorCode = 'FORBIDDEN') {
    super(403, message, errorCode);
  }
}

export class NotFoundException extends NestHttpException {
  constructor(message: string, errorCode = 'NOT_FOUND') {
    super(404, message, errorCode);
  }
}

export class ConflictException extends NestHttpException {
  constructor(message: string, errorCode = 'CONFLICT') {
    super(409, message, errorCode);
  }
}

export interface NestExecutionRequest<TActor = unknown> {
  actor?: TActor;
  params?: Record<string, string>;
  query?: Record<string, string>;
  body?: unknown;
  path?: string;
  method?: string;
}

export interface NestExecutionContext {
  getHandlerName(): string;
  getClassName(): string;
  switchToHttp(): {
    getRequest<T = NestExecutionRequest>(): T;
  };
}

export interface NestCanActivate {
  canActivate(context: NestExecutionContext): boolean | Promise<boolean>;
}
