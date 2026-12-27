import { env } from "./config/env.js";
import { startJobs } from "./jobs/index.js";
import { connectMongo, disconnectMongo } from "./lib/db.js";
import { logger } from "./lib/logger.js";
import { connectRedis, disconnectRedis } from "./lib/redis.js";

let isShuttingDown = false;

async function bootstrapWorker() {
  logger.info({ env: env.NODE_ENV }, "Starting SeatCraft worker process");

  void connectMongo().catch((err) => {
    logger.error({ err }, "Worker initial MongoDB connection failed");
  });

  void connectRedis().catch((err) => {
    logger.error({ err }, "Worker initial Redis connection failed");
  });

  const jobs = await startJobs();
  logger.info("SeatCraft worker process running");

  const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    logger.info({ signal }, "Shutting down worker gracefully");
    const forceTimer = setTimeout(() => {
      logger.error("Worker shutdown timed out; forcing exit");
      process.exit(1);
    }, 10_000);
    forceTimer.unref();

    try {
      await jobs.stop();
      await Promise.allSettled([disconnectMongo(), disconnectRedis()]);
      logger.info("Worker shutdown complete");
      process.exit(0);
    } catch (err) {
      logger.error({ err }, "Error during worker shutdown");
      process.exit(1);
    }
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrapWorker().catch((err) => {
  logger.fatal({ err }, "Failed to start SeatCraft worker process");
  process.exit(1);
});
