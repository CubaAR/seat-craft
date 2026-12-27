import mongoose from "mongoose";
import { env } from "../config/env.js";
import { logger } from "./logger.js";

let listenersAttached = false;

function attachListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on("connected", () => {
    logger.info({ db: mongoose.connection.name }, "MongoDB connected");
  });

  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
  });

  mongoose.connection.on("error", (err) => {
    logger.error({ err }, "MongoDB connection error");
  });
}

export async function connectMongo() {
  attachListeners();

  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
    return;
  }

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 30000,
    autoIndex: env.NODE_ENV !== "production",
  });
}

export async function disconnectMongo() {
  if (
    mongoose.connection.readyState !== mongoose.ConnectionStates.disconnected
  ) {
    await mongoose.disconnect();
  }
}

export async function checkMongoHealth() {
  const start = performance.now();
  try {
    if (
      mongoose.connection.readyState !== mongoose.ConnectionStates.connected ||
      !mongoose.connection.db
    ) {
      return {
        status: "down",
        error: `Connection state: ${mongoose.connection.readyState}`,
      };
    }

    await mongoose.connection.db.admin().command({ ping: 1 });
    return {
      status: "up",
      latencyMs: Math.round((performance.now() - start) * 100) / 100,
    };
  } catch (err) {
    return {
      status: "down",
      latencyMs: Math.round((performance.now() - start) * 100) / 100,
      error: err instanceof Error ? err.message : "Unknown MongoDB error",
    };
  }
}
