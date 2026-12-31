import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import { env } from "../config/env.js";
import { logger } from "../lib/logger.js";
import { expireStaleHolds } from "../modules/holds/hold.sweeper.js";

const HOLD_EXPIRY_QUEUE_NAME = "hold-expiry";
const HOLD_EXPIRY_JOB_NAME = "hold-expiry-sweeper";
const HOLD_EXPIRY_INTERVAL_MS = 30_000;

let holdExpiryQueue = null;
let holdExpiryWorker = null;
let queueConnection = null;
let workerConnection = null;

function createBullmqRedisClient(role) {
  const client = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    retryStrategy(times) {
      return Math.min(times * 250, 3000);
    },
  });

  client.on("error", (err) => {
    logger.error({ err, role }, "BullMQ Redis connection error");
  });

  return client;
}

async function closeRedisClient(client) {
  if (!client || client.status === "end") return;
  try {
    await client.quit();
  } catch {
    client.disconnect();
  }
}

export async function startHoldExpiryJob() {
  if (holdExpiryQueue || holdExpiryWorker) {
    return;
  }

  try {
    queueConnection = createBullmqRedisClient("hold-expiry-queue");
    workerConnection = createBullmqRedisClient("hold-expiry-worker");

    holdExpiryQueue = new Queue(HOLD_EXPIRY_QUEUE_NAME, {
      connection: queueConnection,
    });

    holdExpiryQueue.on("error", (err) => {
      logger.error({ err }, "Hold expiry queue error");
    });

    await holdExpiryQueue.upsertJobScheduler(
      HOLD_EXPIRY_JOB_NAME,
      { every: HOLD_EXPIRY_INTERVAL_MS },
      {
        name: HOLD_EXPIRY_JOB_NAME,
        data: {},
        opts: {
          removeOnComplete: 50,
          removeOnFail: 100,
        },
      },
    );

    holdExpiryWorker = new Worker(
      HOLD_EXPIRY_QUEUE_NAME,
      async (job) => {
        const result = await expireStaleHolds();
        if (result.expiredCount > 0) {
          logger.info(
            { jobId: job.id, expiredCount: result.expiredCount },
            "Hold expiry sweeper expired stale holds",
          );
        }
        return result;
      },
      {
        connection: workerConnection,
        concurrency: 1,
      },
    );

    holdExpiryWorker.on("failed", (job, err) => {
      logger.error(
        { err, jobId: job?.id, jobName: job?.name },
        "Hold expiry sweeper job failed",
      );
    });

    holdExpiryWorker.on("error", (err) => {
      logger.error({ err }, "Hold expiry worker error");
    });

    await holdExpiryWorker.waitUntilReady();

    logger.info(
      {
        queue: HOLD_EXPIRY_QUEUE_NAME,
        jobName: HOLD_EXPIRY_JOB_NAME,
        intervalMs: HOLD_EXPIRY_INTERVAL_MS,
      },
      "Hold expiry sweeper job registered",
    );
  } catch (err) {
    await stopHoldExpiryJob();
    throw err;
  }
}

export async function stopHoldExpiryJob() {
  const worker = holdExpiryWorker;
  const queue = holdExpiryQueue;
  const wConn = workerConnection;
  const qConn = queueConnection;

  holdExpiryWorker = null;
  holdExpiryQueue = null;
  workerConnection = null;
  queueConnection = null;

  try {
    if (worker) {
      await worker.close();
    }
    if (queue) {
      await queue.close();
    }
  } finally {
    await Promise.allSettled([
      closeRedisClient(wConn),
      closeRedisClient(qConn),
    ]);
  }

  if (worker || queue) {
    logger.info("Hold expiry sweeper job stopped");
  }
}
