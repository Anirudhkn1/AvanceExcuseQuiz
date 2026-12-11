import { QUESTIONS } from "./_questions.js";
import { ipOf, store, storeConfigured, throttled } from "./_store.js";

// Returns everyone's answers. No password: anyone who knows the /admin.html address can read them.
const MAX_ROWS = 30000; // newest first

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (throttled(`admin:${ipOf(req)}`, 30)) return res.status(429).json({ error: "Too many requests. Wait a minute." });
  if (!storeConfigured()) return res.status(500).json({ error: "Storage is not set up yet." });

  try {
    const db = await store();
    const { rows } = await db.execute({ sql: "SELECT player_id, name, question_id, answer, created_at FROM answers ORDER BY created_at DESC LIMIT ?", args: [MAX_ROWS] });
    const byPlayer = new Map(); // insertion order = newest activity first
    for (const r of rows) {
      let p = byPlayer.get(r.player_id);
      if (!p) byPlayer.set(r.player_id, (p = { id: r.player_id, name: r.name, t: Number(r.created_at), answers: {} }));
      p.answers[r.question_id] = r.answer;
    }
    res.status(200).json({ questions: QUESTIONS, players: [...byPlayer.values()] });
  } catch (e) {
    console.error("admin read failed", e.message);
    res.status(502).json({ error: "Couldn't read the store." });
  }
}
