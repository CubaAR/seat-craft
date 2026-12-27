import { getLivenessStatus, getReadinessStatus } from "./health.service.js";

export function getHealthHandler(_req, res) {
  res.status(200).json(getLivenessStatus());
}

export async function getReadyHandler(_req, res, next) {
  try {
    const { isReady, payload } = await getReadinessStatus();
    res.status(isReady ? 200 : 503).json(payload);
  } catch (err) {
    next(err);
  }
}
