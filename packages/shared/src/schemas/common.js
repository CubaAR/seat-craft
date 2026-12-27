import { z } from "zod";
import {
  HOLD_STATUSES,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  SEAT_STATUSES,
  TICKET_STATUSES,
} from "../enums/index.js";
import { ErrorCode } from "../errorCodes.js";

/** Money is always stored and transported as non-negative integer paise (INR * 100). */
export const paiseSchema = z
  .number()
  .int("Amount must be an integer in paise")
  .nonnegative("Amount in paise cannot be negative");

/** Strict UTC ISO-8601 timestamp string ending in `Z`. */
export const utcIsoTimestampSchema = z
  .string()
  .datetime({ message: "Timestamp must be a valid UTC ISO-8601 string" });

/** Standard 24-hex MongoDB ObjectId string. */
export const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ObjectId format");

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const errorCodeSchema = z.enum(Object.values(ErrorCode));

export const apiErrorResponseSchema = z.object({
  code: errorCodeSchema,
  message: z.string(),
  details: z.unknown().optional(),
});

export const seatStatusSchema = z.enum(SEAT_STATUSES);
export const holdStatusSchema = z.enum(HOLD_STATUSES);
export const orderStatusSchema = z.enum(ORDER_STATUSES);
export const paymentStatusSchema = z.enum(PAYMENT_STATUSES);
export const ticketStatusSchema = z.enum(TICKET_STATUSES);
