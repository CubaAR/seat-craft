import { healthResponseSchema, readyResponseSchema } from "@seatcraft/shared";
import { useQuery } from "@tanstack/react-query";
import { ApiClientError, apiRequest } from "@/lib/api";

export const systemQueryKeys = {
  health: ["system", "health"],
  ready: ["system", "ready"],
};

export function useHealth() {
  return useQuery({
    queryKey: systemQueryKeys.health,
    queryFn: () =>
      apiRequest("/health", {
        parse: (data) => healthResponseSchema.parse(data),
      }),
    refetchInterval: 30_000,
  });
}

export function useReadiness() {
  return useQuery({
    queryKey: systemQueryKeys.ready,
    queryFn: async () => {
      try {
        return await apiRequest("/ready", {
          parse: (data) => readyResponseSchema.parse(data),
        });
      } catch (err) {
        // `/ready` returns 503 with the valid ReadyResponse JSON body when degraded.
        if (err instanceof ApiClientError && err.status === 503) {
          const parsed = readyResponseSchema.safeParse(err.details);
          if (parsed.success) {
            return parsed.data;
          }
        }
        throw err;
      }
    },
    refetchInterval: 15_000,
  });
}
