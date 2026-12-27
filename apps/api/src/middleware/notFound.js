import { ErrorCode } from "@seatcraft/shared";
import { AppError } from "../lib/errors.js";

export function notFoundMiddleware(req, _res, next) {
  next(
    new AppError({
      code: ErrorCode.NOT_FOUND,
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    }),
  );
}
