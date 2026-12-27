export const SeatStatus = Object.freeze({
  AVAILABLE: "AVAILABLE",
  HELD: "HELD",
  SOLD: "SOLD",
  BLOCKED: "BLOCKED",
});

export const HoldStatus = Object.freeze({
  ACTIVE: "ACTIVE",
  CONVERTED: "CONVERTED",
  EXPIRED: "EXPIRED",
  RELEASED: "RELEASED",
});

export const OrderStatus = Object.freeze({
  PENDING: "PENDING",
  AWAITING_PAYMENT: "AWAITING_PAYMENT",
  CONFIRMED: "CONFIRMED",
  CANCELLED: "CANCELLED",
  EXPIRED: "EXPIRED",
  REFUNDED: "REFUNDED",
});

export const PaymentStatus = Object.freeze({
  INITIATED: "INITIATED",
  AUTHORIZED: "AUTHORIZED",
  CAPTURED: "CAPTURED",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
});

export const TicketStatus = Object.freeze({
  ISSUED: "ISSUED",
  USED: "USED",
  CANCELLED: "CANCELLED",
  REFUNDED: "REFUNDED",
});

export const SEAT_STATUSES = Object.freeze(Object.values(SeatStatus));
export const HOLD_STATUSES = Object.freeze(Object.values(HoldStatus));
export const ORDER_STATUSES = Object.freeze(Object.values(OrderStatus));
export const PAYMENT_STATUSES = Object.freeze(Object.values(PaymentStatus));
export const TICKET_STATUSES = Object.freeze(Object.values(TicketStatus));
