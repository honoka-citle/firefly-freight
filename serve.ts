// A tiny static server for playing Firefly Freight locally:
//   node serve.ts   ->   http://localhost:8080
// Node 22 standard library only; it serves nothing outside game/.

import { readFileSync, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const gameDir = join(root, "game");
const port = Number(process.env.PORT ?? 8080);

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const relative = normalize(decodeURIComponent(url.pathname)).replace(/^[/\\]+/, "");
  const filePath = join(gameDir, relative === "" ? "index.html" : relative);
  if (!filePath.startsWith(gameDir) || !existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404, { "content-type": "text/plain" });
    response.end("not found");
    return;
  }
  response.writeHead(200, { "content-type": types[extname(filePath)] ?? "application/octet-stream" });
  response.end(readFileSync(filePath));
});

server.listen(port, () => {
  console.log(`Firefly Freight at http://localhost:${port}`);
});
