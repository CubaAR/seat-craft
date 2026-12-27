import { z } from "zod";

const webEnvSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default("SeatCraft"),
  VITE_API_BASE_URL: z.string().url().default("http://127.0.0.1:4000/api/v1"),
  VITE_SOCKET_URL: z.string().url().default("http://127.0.0.1:4000"),
});

export const webEnv = webEnvSchema.parse({
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME || undefined,
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL || undefined,
  VITE_SOCKET_URL: import.meta.env.VITE_SOCKET_URL || undefined,
});
