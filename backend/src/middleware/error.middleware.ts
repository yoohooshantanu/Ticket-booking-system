import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors';

interface BodyParserError extends Error {
  type?: string;
  status?: number;
  statusCode?: number;
}

function getBodyParserError(err: unknown): BodyParserError | null {
  if (!(err instanceof Error)) {
    return null;
  }
  return err as BodyParserError;
}

/**
 * Translates AppError, ZodError, body-parser errors, and unexpected errors into { error: { code, message } } JSON responses.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    const message = err.issues[0]?.message ?? 'Validation failed';
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message,
      },
    });
    return;
  }

  const bodyErr = getBodyParserError(err);
  if (bodyErr?.type === 'entity.too.large' || bodyErr?.status === 413 || bodyErr?.statusCode === 413) {
    res.status(413).json({
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload is too large',
      },
    });
    return;
  }

  if (
    err instanceof SyntaxError &&
    (bodyErr?.type === 'entity.parse.failed' || 'body' in err)
  ) {
    res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON in request body',
      },
    });
    return;
  }

  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
    },
  });
}
