/**
 * Assert that a monetary amount is a non-negative integer in paise (INR * 100).
 */
export function assertPaise(value, label = "amount") {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative integer in paise`);
  }
  return value;
}

/**
 * Current UTC timestamp as a Date instance.
 */
export function nowUtc() {
  return new Date();
}

/**
 * Current UTC timestamp formatted as an ISO-8601 string ending in `Z`.
 */
export function nowUtcIso() {
  return new Date().toISOString();
}
