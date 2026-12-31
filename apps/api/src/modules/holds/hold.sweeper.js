import { HoldStatus, SeatStatus } from "@seatcraft/shared";
import mongoose from "mongoose";
import { logger } from "../../lib/logger.js";
import { Seat } from "../seats/seat.model.js";
import { releaseSeatLocks } from "./hold.lua.js";
import { Hold } from "./hold.model.js";

export async function expireStaleHolds({ limit = 50 } = {}) {
  const staleHolds = await Hold.find({
    status: HoldStatus.ACTIVE,
    releaseAt: { $lte: new Date() },
  })
    .sort({ releaseAt: 1 })
    .limit(limit)
    .select("_id eventId seatIds")
    .lean();

  let expiredCount = 0;

  for (const hold of staleHolds) {
    let expiredHold = null;
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const updatedHold = await Hold.findOneAndUpdate(
          {
            _id: hold._id,
            status: HoldStatus.ACTIVE,
          },
          {
            $set: { status: HoldStatus.EXPIRED },
          },
          {
            new: true,
            session,
          },
        );

        if (!updatedHold) {
          return;
        }

        await Seat.updateMany(
          {
            eventId: updatedHold.eventId,
            seatId: { $in: updatedHold.seatIds },
            activeHoldId: updatedHold._id,
          },
          {
            $set: {
              status: SeatStatus.AVAILABLE,
              activeHoldId: null,
            },
          },
          { session },
        );

        expiredHold = updatedHold;
      });
    } finally {
      await session.endSession();
    }

    if (!expiredHold) {
      continue;
    }

    expiredCount += 1;

    try {
      await releaseSeatLocks({
        eventId: expiredHold.eventId.toString(),
        seatIds: expiredHold.seatIds,
        holdId: expiredHold._id.toString(),
      });
    } catch (err) {
      logger.error(
        {
          err,
          eventId: expiredHold.eventId.toString(),
          holdId: expiredHold._id.toString(),
          seatIds: expiredHold.seatIds,
        },
        "Failed to release Redis seat locks after expiring stale hold",
      );
    }
  }

  return { expiredCount };
}
