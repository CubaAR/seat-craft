import { pinoHttp } from "pino-http";
import { logger } from "../lib/logger.js";

export const httpLoggerMiddleware = pinoHttp({
  logger,
  genReqId: (req) => String(req.headers["x-request-id"] ?? ""),
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },
  autoLogging: {
    ignore: (req) => req.url === "/api/v1/health",
  },
});
