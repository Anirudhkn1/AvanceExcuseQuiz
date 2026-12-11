# Avance Excuse Exam

An 8-question funny quiz. Each round shows a trouble-making scenario (no homework, late, caught on your phone...). The player types an excuse. Every answer is saved to a Turso database, with the player's name. No AI, no scoring, no login, just a name.

Standalone: it has nothing to do with the Avance Schools app or its server.

## Files

- `index.html` is the quiz (Avance dark look, no build step).
- `admin.html` is where you read all answers and download a CSV (no password: anyone with the address can open it).
- `api/_questions.js` holds the 8 scenarios (edit them here).
- `api/questions.js` serves the scenarios to the page.
- `api/answer.js` saves one answer.
- `api/admin.js` returns all answers to `admin.html`.
- `api/_store.js` connects to Turso and creates the `answers` table on first use.

## 1. Create the Turso database

```
turso auth login
turso db create avance-excuse-exam
turso db show avance-excuse-exam --url          # TURSO_DATABASE_URL
turso db tokens create avance-excuse-exam        # TURSO_AUTH_TOKEN
```

(Or use the Turso dashboard at https://turso.tech.) The table is created automatically, so there is nothing to run by hand.

## 2. Deploy on Vercel

1. Push this repo to GitHub and import it in Vercel (framework preset: **Other**, no build command).
2. Add two environment variables: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`.
3. Deploy. The quiz is at `/`, your answers are at `/admin.html`. Make the QR code from the `/` URL.

## Run locally

```
npm install
npm i -g vercel
copy .env.example .env      # fill it in; TURSO_DATABASE_URL=file:local.db works without Turso
vercel dev
```

## Notes

- Each player gets a random id in their browser. Answers are saved one at a time, so partial runs are kept.
- Answers are capped at 280 characters and names at 20. Each visitor is limited to 60 saves per minute.
- The CSV download prefixes cells starting with `=`, `+`, `-` or `@` so Excel can't run them as formulas.
- The start screen tells players their name and answers are saved.
