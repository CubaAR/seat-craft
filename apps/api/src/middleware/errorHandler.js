import { ErrorCode } from "@seatcraft/shared";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../lib/errors.js";
import { logger } from "../lib/logger.js";

export function errorHandlerMiddleware(err, req, res, _next) {
  const requestId = req.headers["x-request-id"];

  if (err instanceof AppError) {
    if (!err.isOperational || err.statusCode >= 500) {
      logger.error({ err, requestId }, "Application error");
    }
    res.status(err.statusCode).json({
      code: err.code,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      code: ErrorCode.VALIDATION_ERROR,
      message: "Request validation failed",
      details: err.flatten(),
    });
    return;
  }

  if (err instanceof SyntaxError && err.status === 400) {
    res.status(400).json({
      code: ErrorCode.BAD_REQUEST,
      message: "Malformed JSON request body",
    });
    return;
  }

  logger.error({ err, requestId }, "Unhandled server error");
  res.status(500).json({
    code: ErrorCode.INTERNAL_ERROR,
    message:
      env.NODE_ENV === "production"
        ? "An unexpected internal error occurred"
        : err instanceof Error
          ? err.message
          : "Unknown error",
  });
}
