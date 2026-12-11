import { QUESTIONS } from "./_questions.js";

export default function handler(req, res) {
  res.setHeader("Cache-Control", "public, max-age=300");
  res.status(200).json({ questions: QUESTIONS });
}
