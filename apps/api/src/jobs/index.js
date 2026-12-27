import { logger } from "../lib/logger.js";

/**
 * Placeholder job registry for the background worker process.
 * Hold-expiry, reconciliation, and outbox jobs will be registered in later milestones.
 */
export async function startJobs() {
  logger.info("Worker job registry initialized (no active jobs yet)");

  const heartbeat = setInterval(() => {
    logger.debug(
      { uptimeSeconds: Math.round(process.uptime()) },
      "Worker heartbeat",
    );
  }, 60_000);
  heartbeat.unref();

  return {
    stop: async () => {
      clearInterval(heartbeat);
      logger.info("Worker job registry stopped");
    },
  };
}
