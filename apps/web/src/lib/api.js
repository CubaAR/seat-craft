import { apiErrorResponseSchema, ErrorCode } from "@seatcraft/shared";
import { webEnv } from "./env";

export class ApiClientError extends Error {
  constructor(status, payload) {
    super(payload.message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = payload.code;
    this.details = payload.details;
  }
}

export async function apiRequest(path, init) {
  const url = `${webEnv.VITE_API_BASE_URL.replace(/\/$/, "")}${path}`;
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  const rawText = await response.text();
  const data = rawText ? JSON.parse(rawText) : undefined;

  if (!response.ok) {
    const parsedError = apiErrorResponseSchema.safeParse(data);
    if (parsedError.success) {
      throw new ApiClientError(response.status, parsedError.data);
    }
    throw new ApiClientError(response.status, {
      code: ErrorCode.INTERNAL_ERROR,
      message: `Request failed with status ${response.status}`,
      details: data,
    });
  }

  return init?.parse ? init.parse(data) : data;
}
