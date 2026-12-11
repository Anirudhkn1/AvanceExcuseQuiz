import { createClient } from "@libsql/client";

// Turso (libSQL) storage. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN on Vercel.
// For a quick local run without Turso you can set TURSO_DATABASE_URL=file:local.db (no token needed).
let db = null;
let ready = null;

export const storeConfigured = () => Boolean(process.env.TURSO_DATABASE_URL);

/** The database, with the table created on first use. */
export async function store() {
  if (!db) db = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
  ready ??= db
    .batch(
      [
        `CREATE TABLE IF NOT EXISTS answers (
           player_id   TEXT    NOT NULL,
           name        TEXT    NOT NULL,
           question_id INTEGER NOT NULL,
           answer      TEXT    NOT NULL,
           created_at  INTEGER NOT NULL,
           PRIMARY KEY (player_id, question_id)
         )`,
        "CREATE INDEX IF NOT EXISTS answers_created ON answers (created_at)",
      ],
      "write",
    )
    .catch((e) => {
      ready = null; // try the setup again on the next request
      throw e;
    });
  await ready;
  return db;
}

// A small per-visitor limiter, enough to slow a runaway loop.
const hits = new Map();
export function throttled(ip, perMinute) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (list.length >= perMinute) return true;
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

export const ipOf = (req) => String(req.headers["x-forwarded-for"] ?? req.socket?.remoteAddress ?? "").split(",")[0].trim();
