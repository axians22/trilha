import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus, Injectable, Logger, type PipeTransform } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { z } from 'zod';

/** Stable error codes shared with the frontend. The UI picks its text from the code. */
export enum ErrorCode {
  VALIDATION_FAILED = 'VALIDATION_FAILED',
  UNAUTHENTICATED = 'UNAUTHENTICATED',
  FORBIDDEN = 'FORBIDDEN',
  EMAIL_NOT_ALLOWED = 'EMAIL_NOT_ALLOWED',
  ACCOUNT_BLOCKED = 'ACCOUNT_BLOCKED',
  ORIGIN_NOT_ALLOWED = 'ORIGIN_NOT_ALLOWED',
  NOT_FOUND = 'NOT_FOUND',
  GOOGLE_NOT_CONFIGURED = 'GOOGLE_NOT_CONFIGURED',
  INVALID_GOOGLE_TOKEN = 'INVALID_GOOGLE_TOKEN',
  GOOGLE_UNAVAILABLE = 'GOOGLE_UNAVAILABLE',
  INTERNAL = 'INTERNAL',
}

export interface ErrorBody {
  statusCode: number;
  code: ErrorCode;
  message: string;
  details?: unknown;
}

/** An HTTP error carrying a stable code. Throw this instead of bare Nest exceptions. */
export class AppException extends HttpException {
  constructor(
    readonly code: ErrorCode,
    message: string,
    status: number,
    readonly details?: unknown,
  ) {
    super({ statusCode: status, code, message, ...(details === undefined ? {} : { details }) }, status);
  }

  static validation(details: unknown): AppException {
    return new AppException(ErrorCode.VALIDATION_FAILED, 'Request validation failed', HttpStatus.BAD_REQUEST, details);
  }
  static notFound(message = 'Not found'): AppException {
    return new AppException(ErrorCode.NOT_FOUND, message, HttpStatus.NOT_FOUND);
  }
  static forbidden(code: ErrorCode = ErrorCode.FORBIDDEN, message = 'Forbidden'): AppException {
    return new AppException(code, message, HttpStatus.FORBIDDEN);
  }
  static unauthenticated(message = 'Authentication required'): AppException {
    return new AppException(ErrorCode.UNAUTHENTICATED, message, HttpStatus.UNAUTHORIZED);
  }
}

function codeForStatus(status: number): ErrorCode {
  if (status === 401) return ErrorCode.UNAUTHENTICATED;
  if (status === 403) return ErrorCode.FORBIDDEN;
  if (status === 404) return ErrorCode.NOT_FOUND;
  return status >= 400 && status < 500 ? ErrorCode.VALIDATION_FAILED : ErrorCode.INTERNAL;
}

/** Every error becomes { statusCode, code, message, details? }; stacks and driver messages only go to the log. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const req = host.switchToHttp().getRequest<Request | undefined>();
    const body = this.toBody(exception, `${req?.method ?? ''} ${req?.route?.path ?? req?.path ?? ''}`.trim());
    if (res.headersSent) {
      if (!res.writableEnded) res.end();
      return;
    }
    res.status(body.statusCode).json(body);
  }

  toBody(exception: unknown, where = ''): ErrorBody {
    if (exception instanceof AppException) {
      return { statusCode: exception.getStatus(), code: exception.code, message: exception.message, ...(exception.details === undefined ? {} : { details: exception.details }) };
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      if (status < 500) return { statusCode: status, code: codeForStatus(status), message: status === 400 ? 'Malformed request body' : 'Request failed' };
      // A deliberate 5xx (the health check's 503): its status stays, with the generic body.
      return { statusCode: status, code: ErrorCode.INTERNAL, message: status === 503 ? 'Service unavailable' : 'Internal server error' };
    }
    // Prisma and driver messages (and so their stacks) quote query arguments, such as e-mails: the class name only.
    const name = exception instanceof Error ? exception.name : typeof exception;
    const quotesData = /prisma|driver|database|pg/i.test(name);
    this.logger.error(`Unhandled ${name}${where ? ` on ${where}` : ''}`, exception instanceof Error && !quotesData ? exception.stack : undefined);
    return { statusCode: HttpStatus.INTERNAL_SERVER_ERROR, code: ErrorCode.INTERNAL, message: 'Internal server error' };
  }
}

/** Validates a route argument against a zod schema: `@Body(new ZodValidationPipe(schema))`. */
@Injectable()
export class ZodValidationPipe<S extends z.ZodType> implements PipeTransform<unknown, z.output<S>> {
  constructor(private readonly schema: S) {}

  transform(value: unknown): z.output<S> {
    const result = this.schema.safeParse(value);
    if (!result.success) throw AppException.validation(result.error.issues.map((i) => ({ path: i.path.map(String).join('.'), message: i.message })));
    return result.data;
  }
}
