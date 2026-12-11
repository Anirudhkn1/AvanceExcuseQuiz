// Local dev server: serves the static pages and the /api functions, no Vercel CLI or login needed.
// Run: npm run local   (reads .env)  ->  http://localhost:3000
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon" };

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    try {
      const m = url.pathname.match(/^\/api\/([A-Za-z0-9-]+)$/);
      if (m && !m[1].startsWith("_") && fs.existsSync(path.join(root, "api", m[1] + ".js"))) {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString();
        req.query = Object.fromEntries(url.searchParams);
        req.body = raw && (req.headers["content-type"] || "").includes("json") ? JSON.parse(raw) : raw;
        res.status = (code) => ((res.statusCode = code), res);
        res.json = (obj) => (res.setHeader("Content-Type", "application/json"), res.end(JSON.stringify(obj)));
        const mod = await import(pathToFileURL(path.join(root, "api", m[1] + ".js")).href);
        return await mod.default(req, res);
      }
      // Only the two public pages are served; never .env, api sources or node_modules.
      const pages = { "/": "index.html", "/index.html": "index.html", "/admin.html": "admin.html" };
      const page = pages[url.pathname];
      if (!page) {
        res.statusCode = 404;
        return res.end("Not found");
      }
      res.setHeader("Content-Type", types[path.extname(page)]);
      res.end(fs.readFileSync(path.join(root, page)));
    } catch (e) {
      console.error(e);
      res.statusCode = 500;
      res.end("Server error");
    }
  })
  .listen(PORT, () => console.log(`Excuse Exam running at http://localhost:${PORT}`));
