import { Redis } from "ioredis";
import { env } from "../config/env.js";
import { logger } from "./logger.js";

let redisClient = null;

export function getRedisClient() {
  if (!redisClient) {
    redisClient = new Redis(env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 2,
      connectTimeout: 5000,
      enableReadyCheck: true,
      retryStrategy(times) {
        return Math.min(times * 250, 3000);
      },
    });

    redisClient.on("ready", () => {
      logger.info("Redis connected and ready");
    });

    redisClient.on("reconnecting", (delayMs) => {
      logger.warn({ delayMs }, "Redis reconnecting");
    });

    redisClient.on("error", (err) => {
      logger.error({ err }, "Redis client error");
    });
  }

  return redisClient;
}

export async function connectRedis() {
  const client = getRedisClient();
  if (client.status === "ready" || client.status === "connecting") {
    return;
  }
  await client.connect();
}

export async function disconnectRedis() {
  if (!redisClient) return;
  const client = redisClient;
  redisClient = null;
  if (client.status === "end") return;
  try {
    await client.quit();
  } catch {
    client.disconnect();
  }
}

export async function checkRedisHealth() {
  const start = performance.now();
  try {
    const client = getRedisClient();
    if (client.status !== "ready") {
      return {
        status: "down",
        error: `Connection state: ${client.status}`,
      };
    }

    const reply = await client.ping();
    if (reply !== "PONG") {
      return {
        status: "down",
        latencyMs: Math.round((performance.now() - start) * 100) / 100,
        error: `Unexpected PING reply: ${reply}`,
      };
    }

    return {
      status: "up",
      latencyMs: Math.round((performance.now() - start) * 100) / 100,
    };
  } catch (err) {
    return {
      status: "down",
      latencyMs: Math.round((performance.now() - start) * 100) / 100,
      error: err instanceof Error ? err.message : "Unknown Redis error",
    };
  }
}
