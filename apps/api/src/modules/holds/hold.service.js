import { ErrorCode, HoldStatus, SeatStatus } from "@seatcraft/shared";
import mongoose from "mongoose";
import { AppError } from "../../lib/errors.js";
import { logger } from "../../lib/logger.js";
import { assertPaise, nowUtc } from "../../lib/money.js";
import { Event } from "../events/event.model.js";
import { Seat } from "../seats/seat.model.js";
import { acquireSeatLocks, releaseSeatLocks } from "./hold.lua.js";
import { Hold } from "./hold.model.js";

const MIN_SEATS_PER_HOLD = 1;
const MAX_SEATS_PER_HOLD = 10;

function normalizeSeatIds(seatIds) {
  if (!Array.isArray(seatIds)) {
    throw new AppError({
      code: ErrorCode.VALIDATION_ERROR,
      message: "seatIds must be an array",
    });
  }

  const uniqueSeatIds = [
    ...new Set(seatIds.map((seatId) => String(seatId).trim()).filter(Boolean)),
  ];

  if (uniqueSeatIds.length < MIN_SEATS_PER_HOLD) {
    throw new AppError({
      code: ErrorCode.VALIDATION_ERROR,
      message: `At least ${MIN_SEATS_PER_HOLD} seatId is required`,
    });
  }

  if (uniqueSeatIds.length > MAX_SEATS_PER_HOLD) {
    throw new AppError({
      code: ErrorCode.HOLD_LIMIT_EXCEEDED,
      message: `Cannot hold more than ${MAX_SEATS_PER_HOLD} seats at once`,
      details: { maxSeats: MAX_SEATS_PER_HOLD, requestedSeats: uniqueSeatIds.length },
    });
  }

  return uniqueSeatIds;
}

export async function createHold({
  eventId,
  userId,
  seatIds,
  idempotencyKey = null,
  holdTtlSeconds = 600,
  graceSeconds = 120,
}) {
  const uniqueSeatIds = normalizeSeatIds(seatIds);
  const normalizedIdempotencyKey =
    typeof idempotencyKey === "string" && idempotencyKey.trim().length > 0
      ? idempotencyKey.trim()
      : null;

  if (normalizedIdempotencyKey) {
    const existingHold = await Hold.findOne({
      userId,
      idempotencyKey: normalizedIdempotencyKey,
    });
    if (existingHold) {
      return existingHold;
    }
  }

  const holdId = new mongoose.Types.ObjectId();
  const eventIdStr = String(eventId);
  const holdIdStr = holdId.toString();

  const lockResult = await acquireSeatLocks({
    eventId: eventIdStr,
    seatIds: uniqueSeatIds,
    holdId: holdIdStr,
    ttlSeconds: holdTtlSeconds,
  });

  if (!lockResult.acquired) {
    throw new AppError({
      code: ErrorCode.SEAT_UNAVAILABLE,
      statusCode: 409,
      message: "One or more requested seats are currently held",
      details: { conflictedSeatIds: lockResult.conflictedSeatIds },
    });
  }

  try {
    let createdHold = null;
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const event = await Event.findById(eventId).session(session);
        if (!event) {
          throw new AppError({
            code: ErrorCode.NOT_FOUND,
            message: "Event not found",
            details: { eventId: eventIdStr },
          });
        }

        if (event.status !== "published") {
          throw new AppError({
            code: ErrorCode.CONFLICT,
            message: "Event is not currently open for holds",
            details: { eventId: eventIdStr, status: event.status },
          });
        }

        const seats = await Seat.find({
          eventId,
          seatId: { $in: uniqueSeatIds },
        }).session(session);

        if (seats.length !== uniqueSeatIds.length) {
          const foundIds = new Set(seats.map((seat) => seat.seatId));
          const missingSeatIds = uniqueSeatIds.filter((id) => !foundIds.has(id));
          throw new AppError({
            code: ErrorCode.SEAT_NOT_FOUND,
            message: "One or more requested seats were not found for this event",
            details: { missingSeatIds },
          });
        }

        const unavailableSeats = seats.filter(
          (seat) => seat.status !== SeatStatus.AVAILABLE,
        );
        if (unavailableSeats.length > 0) {
          throw new AppError({
            code: ErrorCode.SEAT_UNAVAILABLE,
            statusCode: 409,
            message: "One or more requested seats are not available",
            details: {
              conflictedSeatIds: unavailableSeats.map((seat) => seat.seatId),
            },
          });
        }

        const totalPaise = seats.reduce(
          (sum, seat) =>
            sum + assertPaise(seat.pricePaise, `seat ${seat.seatId} pricePaise`),
          0,
        );

        const now = nowUtc();
        const expiresAt = new Date(now.getTime() + holdTtlSeconds * 1000);
        const releaseAt = new Date(expiresAt.getTime() + graceSeconds * 1000);

        const [hold] = await Hold.create(
          [
            {
              _id: holdId,
              eventId,
              userId,
              seatIds: uniqueSeatIds,
              totalPaise,
              status: HoldStatus.ACTIVE,
              expiresAt,
              releaseAt,
              idempotencyKey: normalizedIdempotencyKey,
            },
          ],
          { session },
        );

        const updateResult = await Seat.updateMany(
          {
            eventId,
            seatId: { $in: uniqueSeatIds },
            status: SeatStatus.AVAILABLE,
          },
          {
            $set: {
              status: SeatStatus.HELD,
              activeHoldId: holdId,
            },
          },
          { session },
        );

        if (updateResult.modifiedCount !== uniqueSeatIds.length) {
          throw new AppError({
            code: ErrorCode.SEAT_UNAVAILABLE,
            statusCode: 409,
            message: "One or more requested seats could not be held",
            details: { seatIds: uniqueSeatIds },
          });
        }

        createdHold = hold;
      });
    } finally {
      await session.endSession();
    }

    return createdHold;
  } catch (err) {
    try {
      await releaseSeatLocks({
        eventId: eventIdStr,
        seatIds: uniqueSeatIds,
        holdId: holdIdStr,
      });
    } catch (cleanupErr) {
      logger.error(
        { err: cleanupErr, eventId: eventIdStr, holdId: holdIdStr },
        "Failed to release Redis seat locks after hold creation failure",
      );
    }
    throw err;
  }
}

export async function releaseHold({ holdId, userId }) {
  let hold = null;
  let wasActive = false;
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      hold = await Hold.findOne({ _id: holdId, userId }).session(session);
      if (!hold) {
        throw new AppError({
          code: ErrorCode.HOLD_NOT_FOUND,
          message: "Hold not found",
          details: { holdId: String(holdId) },
        });
      }

      if (hold.status !== HoldStatus.ACTIVE) {
        wasActive = false;
        return;
      }

      wasActive = true;
      hold.status = HoldStatus.RELEASED;
      await hold.save({ session });

      await Seat.updateMany(
        {
          eventId: hold.eventId,
          seatId: { $in: hold.seatIds },
          activeHoldId: hold._id,
        },
        {
          $set: {
            status: SeatStatus.AVAILABLE,
            activeHoldId: null,
          },
        },
        { session },
      );
    });
  } finally {
    await session.endSession();
  }

  if (wasActive && hold) {
    await releaseSeatLocks({
      eventId: hold.eventId.toString(),
      seatIds: hold.seatIds,
      holdId: hold._id.toString(),
    });
  }

  return hold;
}

export async function getHoldById({ holdId, userId }) {
  const filter = userId !== undefined ? { _id: holdId, userId } : { _id: holdId };
  const hold = await Hold.findOne(filter);
  if (!hold) {
    throw new AppError({
      code: ErrorCode.HOLD_NOT_FOUND,
      message: "Hold not found",
      details: { holdId: String(holdId) },
    });
  }
  return hold;
}
