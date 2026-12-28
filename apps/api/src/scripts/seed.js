import { SeatStatus } from "@seatcraft/shared";
import { connectMongo, disconnectMongo } from "../lib/db.js";
import { logger } from "../lib/logger.js";
import { Event } from "../modules/events/event.model.js";
import { Seat } from "../modules/seats/seat.model.js";
import { Venue } from "../modules/venues/venue.model.js";

const SEAT_SECTIONS = [
  { section: "VIP", rows: ["A"], seatsPerRow: 10, pricePaise: 199900 },
  { section: "Gold", rows: ["B", "C"], seatsPerRow: 10, pricePaise: 99900 },
  { section: "Silver", rows: ["D", "E"], seatsPerRow: 10, pricePaise: 49900 },
];

function buildSeatOps(eventId) {
  const ops = [];

  for (const { section, rows, seatsPerRow, pricePaise } of SEAT_SECTIONS) {
    for (const row of rows) {
      for (let number = 1; number <= seatsPerRow; number += 1) {
        const seatId = `${row}-${number}`;
        ops.push({
          updateOne: {
            filter: { eventId, seatId },
            update: {
              $setOnInsert: {
                eventId,
                seatId,
                section,
                row,
                number,
                pricePaise,
                status: SeatStatus.AVAILABLE,
                activeHoldId: null,
              },
            },
            upsert: true,
          },
        });
      }
    }
  }

  return ops;
}

async function seed() {
  try {
    await connectMongo();

    const venue = await Venue.findOneAndUpdate(
      { name: "YMCA Grounds", city: "Chennai" },
      {
        $set: {
          name: "YMCA Grounds",
          city: "Chennai",
          address: "Nandanam, Chennai, Tamil Nadu",
          totalCapacity: 5000,
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );

    const nowMs = Date.now();
    const startsAt = new Date(nowMs + 30 * 24 * 60 * 60 * 1000);
    const saleOpensAt = new Date(nowMs - 60 * 60 * 1000);

    const event = await Event.findOneAndUpdate(
      {
        venueId: venue._id,
        title: "A.R. Rahman — Live in Chennai",
      },
      {
        $set: {
          venueId: venue._id,
          title: "A.R. Rahman — Live in Chennai",
          category: "Concerts",
          startsAt,
          saleOpensAt,
          status: "published",
          currency: "INR",
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );

    const seatOps = buildSeatOps(event._id);
    await Seat.bulkWrite(seatOps, { ordered: false });

    const totalSeats = await Seat.countDocuments({ eventId: event._id });

    logger.info(
      {
        venueId: venue._id.toString(),
        eventId: event._id.toString(),
        totalSeats,
      },
      "Seed completed",
    );
  } catch (err) {
    logger.error({ err }, "Seed failed");
    process.exitCode = 1;
  } finally {
    await disconnectMongo();
  }
}

await seed();
