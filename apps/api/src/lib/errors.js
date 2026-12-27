import { ErrorHttpStatus } from "@seatcraft/shared";

export class AppError extends Error {
  constructor({ code, message, statusCode, details, isOperational = true }) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode ?? ErrorHttpStatus[code];
    this.details = details;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}
