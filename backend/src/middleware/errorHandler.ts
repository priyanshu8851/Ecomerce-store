import type { ErrorRequestHandler, RequestHandler } from 'express';

export const notFound: RequestHandler = (req, res) => { res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` }); };
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  const status = typeof error?.status === 'number' ? error.status : error?.code === 11000 ? 409 : error?.name === 'ValidationError' ? 422 : error?.name === 'CastError' ? 400 : error?.name === 'MulterError' && error?.code === 'LIMIT_FILE_SIZE' ? 413 : error?.name === 'MulterError' ? 400 : 500;
  res.status(status).json({ success: false, message: status === 500 ? 'An unexpected server error occurred.' : error.message });
};
