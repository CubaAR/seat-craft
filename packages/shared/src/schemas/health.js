import { z } from "zod";
import { utcIsoTimestampSchema } from "./common.js";

export const dependencyCheckSchema = z.object({
  status: z.enum(["up", "down"]),
  latencyMs: z.number().nonnegative().optional(),
  error: z.string().optional(),
});

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.string(),
  uptimeSeconds: z.number().nonnegative(),
  timestamp: utcIsoTimestampSchema,
});

export const readyResponseSchema = z.object({
  status: z.enum(["ready", "not_ready"]),
  service: z.string(),
  timestamp: utcIsoTimestampSchema,
  checks: z.object({
    mongodb: dependencyCheckSchema,
    redis: dependencyCheckSchema,
  }),
});
