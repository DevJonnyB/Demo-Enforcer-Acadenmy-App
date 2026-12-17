import type { NextFunction, Request, Response } from 'express';

export const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('API error:', error);

  let status = 500;
  let message = 'Internal server error';

  if (error && typeof error === 'object') {
    if ('status' in error && typeof error.status === 'number') {
      status = error.status;
    }
    if ('message' in error && typeof error.message === 'string') {
      message = error.message;
    }
  }

  res.status(status).json({
    success: false,
    message,
  });
};
