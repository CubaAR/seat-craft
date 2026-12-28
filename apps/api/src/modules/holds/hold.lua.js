import { getRedisClient } from "../../lib/redis.js";

export const ACQUIRE_HOLDS_LUA = `
local conflicts = {}

for i = 1, #KEYS do
  if redis.call("EXISTS", KEYS[i]) == 1 then
    table.insert(conflicts, KEYS[i])
  end
end

if #conflicts > 0 then
  return {0, conflicts}
end

local holdId = ARGV[1]
local ttlSeconds = tonumber(ARGV[2])

for i = 1, #KEYS do
  redis.call("SET", KEYS[i], holdId, "EX", ttlSeconds)
end

return {1, {}}
`.trim();

export const RELEASE_HOLDS_LUA = `
local holdId = ARGV[1]
local released = 0

for i = 1, #KEYS do
  if redis.call("GET", KEYS[i]) == holdId then
    released = released + redis.call("DEL", KEYS[i])
  end
end

return released
`.trim();

export function buildSeatHoldKey(eventId, seatId) {
  return `hold:event:${eventId}:seat:${seatId}`;
}

export async function acquireSeatLocks({
  redis = getRedisClient(),
  eventId,
  seatIds,
  holdId,
  ttlSeconds,
}) {
  if (!Number.isInteger(ttlSeconds) || ttlSeconds <= 0) {
    throw new RangeError("ttlSeconds must be a positive integer");
  }

  const uniqueSeatIds = [...new Set(seatIds.map(String))];
  if (uniqueSeatIds.length === 0) {
    return { acquired: true };
  }

  const keyToSeatId = new Map();
  const keys = uniqueSeatIds.map((seatId) => {
    const key = buildSeatHoldKey(eventId, seatId);
    keyToSeatId.set(key, seatId);
    return key;
  });

  const result = await redis.eval(
    ACQUIRE_HOLDS_LUA,
    keys.length,
    ...keys,
    String(holdId),
    String(ttlSeconds),
  );

  const [acquiredFlag, conflictedKeys = []] = Array.isArray(result)
    ? result
    : [0, []];

  if (Number(acquiredFlag) === 1) {
    return { acquired: true };
  }

  return {
    acquired: false,
    conflictedSeatIds: conflictedKeys.map((key) => keyToSeatId.get(key) ?? key),
  };
}

export async function releaseSeatLocks({
  redis = getRedisClient(),
  eventId,
  seatIds,
  holdId,
}) {
  const uniqueSeatIds = [...new Set(seatIds.map(String))];
  if (uniqueSeatIds.length === 0) {
    return { releasedCount: 0 };
  }

  const keys = uniqueSeatIds.map((seatId) => buildSeatHoldKey(eventId, seatId));

  const released = await redis.eval(
    RELEASE_HOLDS_LUA,
    keys.length,
    ...keys,
    String(holdId),
  );

  return {
    releasedCount: Number(released) || 0,
  };
}
