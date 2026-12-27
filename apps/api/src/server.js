import http from "node:http";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { connectMongo, disconnectMongo } from "./lib/db.js";
import { logger } from "./lib/logger.js";
import { connectRedis, disconnectRedis } from "./lib/redis.js";
import { initRealtime } from "./realtime/index.js";

let isShuttingDown = false;

async function bootstrap() {
  const app = createApp();
  const server = http.createServer(app);

  initRealtime(server);

  server.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, env: env.NODE_ENV },
      "SeatCraft API server listening",
    );
  });

  // Connect asynchronously so /api/v1/health stays live and /api/v1/ready
  // accurately reports degraded (503) if local MongoDB or Redis is starting up.
  void connectMongo().catch((err) => {
    logger.error(
      { err },
      "Initial MongoDB connection failed; /api/v1/ready will report not_ready until available",
    );
  });

  void connectRedis().catch((err) => {
    logger.error(
      { err },
      "Initial Redis connection failed; /api/v1/ready will report not_ready until available",
    );
  });

  const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    logger.info({ signal }, "Shutting down API server gracefully");
    const forceTimer = setTimeout(() => {
      logger.error("Graceful shutdown timed out; forcing exit");
      process.exit(1);
    }, 10_000);
    forceTimer.unref();

    try {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      await Promise.allSettled([disconnectMongo(), disconnectRedis()]);
      logger.info("API server shutdown complete");
      process.exit(0);
    } catch (err) {
      logger.error({ err }, "Error during API server shutdown");
      process.exit(1);
    }
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrap().catch((err) => {
  logger.fatal({ err }, "Failed to start SeatCraft API server");
  process.exit(1);
});
