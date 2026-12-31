const DEFAULT_API_BASE_URL = "http://127.0.0.1:4000";
const DEFAULT_SEAT_ID = "A-1";
const DEFAULT_CONCURRENCY = 100;

function parseConfig() {
  const apiBaseUrl = (process.env.API_BASE_URL?.trim() || DEFAULT_API_BASE_URL).replace(
    /\/+$/,
    "",
  );
  const eventId = process.env.EVENT_ID?.trim() || process.argv[2]?.trim() || "";
  const seatId = process.env.SEAT_ID?.trim() || DEFAULT_SEAT_ID;
  const rawConcurrency = process.env.CONCURRENCY?.trim();
  const concurrency =
    rawConcurrency === undefined || rawConcurrency === ""
      ? DEFAULT_CONCURRENCY
      : Number(rawConcurrency);

  if (!eventId) {
    console.error(
      "Missing EVENT_ID. Pass it via the EVENT_ID env var or as the first CLI argument.",
    );
    console.error(
      "Usage: EVENT_ID=<eventId> [SEAT_ID=A-1] [CONCURRENCY=100] [API_BASE_URL=http://127.0.0.1:4000] node src/scripts/load-test-holds.js",
    );
    process.exit(1);
  }

  if (!Number.isInteger(concurrency) || concurrency < 1) {
    console.error(
      `Invalid CONCURRENCY "${rawConcurrency}". Expected a positive integer.`,
    );
    process.exit(1);
  }

  return { apiBaseUrl, eventId, seatId, concurrency };
}

async function sendHoldRequest({ apiBaseUrl, eventId, seatId, userId }) {
  const res = await fetch(`${apiBaseUrl}/api/v1/holds`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      eventId,
      userId,
      seatIds: [seatId],
    }),
  });

  const text = await res.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = { raw: text };
    }
  }

  return {
    status: res.status,
    userId,
    body,
  };
}

async function cleanupWinnerHold({ apiBaseUrl, holdId, userId }) {
  const url = `${apiBaseUrl}/api/v1/holds/${encodeURIComponent(holdId)}?userId=${encodeURIComponent(userId)}`;
  const res = await fetch(url, { method: "DELETE" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`DELETE failed with status ${res.status}: ${text || res.statusText}`);
  }
  return res.status;
}

async function main() {
  const { apiBaseUrl, eventId, seatId, concurrency } = parseConfig();

  console.log(
    `Firing ${concurrency} concurrent hold requests for event=${eventId}, seat=${seatId} at ${apiBaseUrl}...`,
  );

  const startedAt = Date.now();
  const requests = Array.from({ length: concurrency }, (_, index) =>
    sendHoldRequest({
      apiBaseUrl,
      eventId,
      seatId,
      userId: `load-user-${index + 1}`,
    }),
  );

  const settled = await Promise.allSettled(requests);
  const durationMs = Date.now() - startedAt;

  let created = 0;
  let conflicts = 0;
  let errors = 0;
  const winners = [];
  const unexpectedStatuses = new Map();
  const networkErrors = [];

  for (const result of settled) {
    if (result.status === "rejected") {
      errors += 1;
      networkErrors.push(result.reason?.message || String(result.reason));
      continue;
    }

    const { status, userId, body } = result.value;
    if (status === 201) {
      created += 1;
      winners.push({
        holdId: body?._id ? String(body._id) : null,
        userId,
      });
    } else if (status === 409) {
      conflicts += 1;
    } else {
      errors += 1;
      unexpectedStatuses.set(status, (unexpectedStatuses.get(status) || 0) + 1);
    }
  }

  let cleanupStatus = "skipped";
  let cleanupError = null;

  if (created === 1) {
    const winner = winners[0];
    console.log(
      `Winning hold created: _id=${winner.holdId ?? "<missing>"} (userId=${winner.userId})`,
    );

    if (!winner.holdId) {
      errors += 1;
      cleanupStatus = "failed (missing _id)";
    } else {
      try {
        const status = await cleanupWinnerHold({
          apiBaseUrl,
          holdId: winner.holdId,
          userId: winner.userId,
        });
        cleanupStatus = `released (${status})`;
        console.log(`Cleaned up winning hold: _id=${winner.holdId} (${cleanupStatus})`);
      } catch (err) {
        errors += 1;
        cleanupError = err?.message || String(err);
        cleanupStatus = "failed";
        console.error(`Failed to clean up hold _id=${winner.holdId}: ${cleanupError}`);
      }
    }
  } else if (created > 1) {
    console.error(
      `Double-hold detected! Winning hold IDs: ${winners.map((w) => w.holdId ?? "<missing>").join(", ")}`,
    );
  }

  if (unexpectedStatuses.size > 0) {
    const breakdown = [...unexpectedStatuses.entries()]
      .map(([status, count]) => `${status}=${count}`)
      .join(", ");
    console.error(`Unexpected HTTP statuses: ${breakdown}`);
  }

  if (networkErrors.length > 0) {
    const uniqueSample = [...new Set(networkErrors)].slice(0, 5).join("; ");
    console.error(`Request errors (${networkErrors.length}): ${uniqueSample}`);
  }

  const passed =
    created === 1 && conflicts === concurrency - 1 && errors === 0;

  console.table([
    {
      eventId,
      seatId,
      concurrency,
      created201: created,
      conflicts409: conflicts,
      errors,
      durationMs,
      cleanup: cleanupStatus,
      result: passed ? "PASS" : "FAIL",
    },
  ]);

  if (!passed) {
    process.exitCode = 1;
  }
}

await main();
