import mongoose from "mongoose";
import { HoldStatus } from "@seatcraft/shared";

const holdSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    userId: {
      type: String,
      required: true,
    },
    seatIds: {
      type: [String],
      required: true,
    },
    totalPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "{VALUE} is not an integer value",
      },
    },
    status: {
      type: String,
      enum: Object.values(HoldStatus),
      default: HoldStatus.ACTIVE,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    releaseAt: {
      type: Date,
      required: true,
    },
    idempotencyKey: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

holdSchema.index({ status: 1, releaseAt: 1 });
holdSchema.index(
  { userId: 1, idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $type: "string" } } },
);

export const Hold =
  mongoose.models.Hold || mongoose.model("Hold", holdSchema);
