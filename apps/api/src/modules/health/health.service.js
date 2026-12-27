import { checkMongoHealth } from "../../lib/db.js";
import { nowUtcIso } from "../../lib/money.js";
import { checkRedisHealth } from "../../lib/redis.js";

const SERVICE_NAME = "@seatcraft/api";

export function getLivenessStatus() {
  return {
    status: "ok",
    service: SERVICE_NAME,
    uptimeSeconds: Math.round(process.uptime() * 100) / 100,
    timestamp: nowUtcIso(),
  };
}

export async function getReadinessStatus() {
  const [mongodb, redis] = await Promise.all([
    checkMongoHealth(),
    checkRedisHealth(),
  ]);

  const isReady = mongodb.status === "up" && redis.status === "up";

  return {
    isReady,
    payload: {
      status: isReady ? "ready" : "not_ready",
      service: SERVICE_NAME,
      timestamp: nowUtcIso(),
      checks: {
        mongodb,
        redis,
      },
    },
  };
}
