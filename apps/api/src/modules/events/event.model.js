import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    venueId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Venue",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    startsAt: {
      type: Date,
      required: true,
    },
    saleOpensAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "published", "sold_out", "cancelled"],
      default: "draft",
    },
    currency: {
      type: String,
      default: "INR",
    },
  },
  {
    timestamps: true,
  },
);

eventSchema.index({ status: 1, startsAt: 1 });

export const Event =
  mongoose.models.Event || mongoose.model("Event", eventSchema);
