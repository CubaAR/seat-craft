import { objectIdSchema } from "@seatcraft/shared";
import { z } from "zod";
import { createHold, getHoldById, releaseHold } from "./hold.service.js";

const createHoldBodySchema = z.object({
  eventId: objectIdSchema,
  userId: z.string().trim().min(1, "userId is required"),
  seatIds: z
    .array(z.string().trim().min(1, "Seat ID cannot be empty"))
    .min(1, "At least 1 seatId is required")
    .max(10, "Cannot hold more than 10 seats at once"),
  idempotencyKey: z.string().trim().nullable().optional(),
});

const holdIdParamsSchema = z.object({
  id: objectIdSchema,
});

const getHoldQuerySchema = z.object({
  userId: z.string().trim().min(1).optional(),
});

const releaseHoldUserSchema = z.object({
  userId: z.string().trim().min(1, "userId is required"),
});

export async function createHoldHandler(req, res, next) {
  try {
    const body = createHoldBodySchema.parse(req.body);
    const hold = await createHold({
      eventId: body.eventId,
      userId: body.userId,
      seatIds: body.seatIds,
      idempotencyKey: body.idempotencyKey ?? null,
    });
    res.status(201).json(hold);
  } catch (err) {
    next(err);
  }
}

export async function getHoldHandler(req, res, next) {
  try {
    const { id } = holdIdParamsSchema.parse(req.params);
    const { userId } = getHoldQuerySchema.parse(req.query);
    const hold = await getHoldById({ holdId: id, userId });
    res.status(200).json(hold);
  } catch (err) {
    next(err);
  }
}

export async function releaseHoldHandler(req, res, next) {
  try {
    const { id } = holdIdParamsSchema.parse(req.params);
    const { userId } = releaseHoldUserSchema.parse({
      userId: req.body?.userId ?? req.query?.userId,
    });
    const hold = await releaseHold({ holdId: id, userId });
    res.status(200).json(hold);
  } catch (err) {
    next(err);
  }
}
