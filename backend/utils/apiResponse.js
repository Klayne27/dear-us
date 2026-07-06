export const success = (res, statusCode, data, message = 'Success') =>
  res.status(statusCode).json({ success: true, message, data });

export const failure = (res, statusCode, message = 'Something went wrong', errors = null) =>
  res.status(statusCode).json({ success: false, message, errors });

export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}
