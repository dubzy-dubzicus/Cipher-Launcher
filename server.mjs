// Cipher Launcher static server
// Serves the launcher and the Versions/, Clients/, Version Images/ and
// Client Images/ folders WITH directory listings, so the launcher can
// discover files on hosts that run a real server (Render web service,
// VPS, local machine, ...).
//
// Run: node server.mjs
// Render: New -> Web Service -> Start Command: node server.mjs

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8080);
const HOST = "0.0.0.0";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8"
};

function sendFile(filePath, res) {
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "content-type": MIME[ext] || "application/octet-stream",
    "cache-control": "no-cache"
  });
  fs.createReadStream(filePath).pipe(res);
}

function sendListing(dirPath, urlPath, res) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
    .filter(e => !e.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));

  const base = urlPath.endsWith("/") ? urlPath : urlPath + "/";
  const items = entries.map(e => {
    const name = e.name + (e.isDirectory() ? "/" : "");
    return `<li><a href="${encodeURIComponent(name)}">${name}</a></li>`;
  }).join("\n");

  const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Index of ${base}</title></head>
<body><h1>Index of ${base}</h1><ul>${items}</ul></body></html>`;

  res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" });
  res.end(page);
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
  } catch (e) {
    res.writeHead(400); res.end("Bad request"); return;
  }

  const filePath = path.normalize(path.join(ROOT, urlPath));

  // Never serve anything outside the project folder
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403); res.end("Forbidden"); return;
  }

  fs.stat(filePath, (err, st) => {
    if (!err && st.isDirectory()) {
      const indexPath = path.join(filePath, "index.html");
      if (fs.existsSync(indexPath)) { sendFile(indexPath, res); return; }
      sendListing(filePath, urlPath, res);
      return;
    }
    if (!err && st.isFile()) { sendFile(filePath, res); return; }
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  });
});

server.listen(PORT, HOST, () => {
  console.log(`[cipher] Cipher Launcher serving ${ROOT}`);
  console.log(`[cipher] http://localhost:${PORT}/`);
});
