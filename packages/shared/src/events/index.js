/**
 * Canonical Socket.IO event names shared between API realtime layer and web client.
 */
export const SocketEvents = Object.freeze({
  // Client -> Server
  EVENT_JOIN: "event:join",
  EVENT_LEAVE: "event:leave",

  // Server -> Client
  SEAT_UPDATED: "seat:updated",
  SEATS_BATCH_UPDATED: "seats:batch_updated",
  HOLD_CREATED: "hold:created",
  HOLD_EXPIRED: "hold:expired",
  HOLD_RELEASED: "hold:released",
  ORDER_STATUS_CHANGED: "order:status_changed",
  PAYMENT_STATUS_CHANGED: "payment:status_changed",
  SYSTEM_ERROR: "system:error",
});
