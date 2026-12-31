import mongoose from "mongoose";
import { SeatStatus } from "@seatcraft/shared";

const seatSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    seatId: {
      type: String,
      required: true,
    },
    section: {
      type: String,
      required: true,
    },
    row: {
      type: String,
      required: true,
    },
    number: {
      type: Number,
      required: true,
    },
    pricePaise: {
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
      enum: Object.values(SeatStatus),
      default: SeatStatus.AVAILABLE,
    },
    activeHoldId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hold",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

seatSchema.index({ eventId: 1, seatId: 1 }, { unique: true });
seatSchema.index({ eventId: 1, status: 1 });

export const Seat =
  mongoose.models.Seat || mongoose.model("Seat", seatSchema);
