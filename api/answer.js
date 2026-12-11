import { QUESTIONS } from "./_questions.js";
import { ipOf, store, storeConfigured, throttled } from "./_store.js";

// Saves ONE answer. Each player has a random id (made in their browser); answering the same question again replaces it.
const MAX_ANSWER = 280;
const MAX_NAME = 20;
const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  const sid = String(body?.sid ?? "");
  const q = QUESTIONS.find((x) => x.id === Number(body?.id));
  const name = clean(body?.name, MAX_NAME);
  const answer = clean(body?.answer, MAX_ANSWER);
  if (!/^[A-Za-z0-9-]{8,40}$/.test(sid) || !q) return res.status(400).json({ error: "Bad request." });
  if (!name) return res.status(400).json({ error: "Enter your name first." });
  if (!answer) return res.status(400).json({ error: "Type an excuse first." });

  if (throttled(ipOf(req), 60)) return res.status(429).json({ error: "Easy there. Try again in a minute." });
  if (!storeConfigured()) return res.status(500).json({ error: "Storage is not set up yet." });

  try {
    const db = await store();
    await db.execute({
      sql: `INSERT INTO answers (player_id, name, question_id, answer, created_at) VALUES (?, ?, ?, ?, ?)
            ON CONFLICT (player_id, question_id) DO UPDATE SET name = excluded.name, answer = excluded.answer, created_at = excluded.created_at`,
      args: [sid, name, q.id, answer, Date.now()],
    });
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error("save failed", e.message);
    res.status(502).json({ error: "Couldn't save that. Try again." });
  }
}
