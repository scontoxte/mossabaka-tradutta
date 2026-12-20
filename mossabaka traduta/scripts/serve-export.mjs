#!/usr/bin/env node
/**
 * Minimal static file server for the exported site (output: "export").
 *
 * Usage: node scripts/serve-export.mjs [port]
 * Requires `pnpm build` first (creates out/).
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";

const ROOT = resolve(process.cwd(), "out");
const PORT = Number(process.env.PORT ?? process.argv[2] ?? 3000);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".map": "application/json; charset=utf-8",
};

if (!existsSync(ROOT)) {
  console.error("out/ not found. Run `pnpm build` first.");
  process.exit(1);
}

function sendFile(response, filePath, status = 200) {
  response.writeHead(status, {
    "content-type": MIME[extname(filePath).toLowerCase()] ?? "application/octet-stream",
    "cache-control": "no-cache",
  });
  createReadStream(filePath).pipe(response);
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const pathname = decodeURIComponent(url.pathname);
  let filePath = normalize(join(ROOT, pathname));

  if (filePath !== ROOT && !filePath.startsWith(ROOT + sep)) {
    response.writeHead(403).end("Forbidden");
    return;
  }
  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, "index.html");
  }
  if (!existsSync(filePath) && existsSync(`${filePath}.html`)) {
    filePath = `${filePath}.html`;
  }
  if (!existsSync(filePath)) {
    const notFound = join(ROOT, "404.html");
    if (existsSync(notFound)) {
      sendFile(response, notFound, 404);
    } else {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("Not found");
    }
    return;
  }
  sendFile(response, filePath);
});

server.listen(PORT, () => {
  console.log(`Serving out/ at http://localhost:${PORT}`);
});
