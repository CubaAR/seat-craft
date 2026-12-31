import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandlerMiddleware } from "./middleware/errorHandler.js";
import { httpLoggerMiddleware } from "./middleware/httpLogger.js";
import { notFoundMiddleware } from "./middleware/notFound.js";
import { requestIdMiddleware } from "./middleware/requestId.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { holdRoutes } from "./modules/holds/hold.routes.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((origin) => origin.trim()),
      credentials: true,
    }),
  );
  app.use(requestIdMiddleware);
  app.use(httpLoggerMiddleware);
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  app.use("/api/v1", healthRouter);
  app.use("/api/v1/holds", holdRoutes);

  app.use(notFoundMiddleware);
  app.use(errorHandlerMiddleware);

  return app;
}
