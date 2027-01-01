import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { gzipSync } from "node:zlib";
import { once } from "node:events";
const types = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".css": "text/css",
  ".js": "text/javascript",
  ".html": "text/html",
  ".xml": "application/xml",
  ".webm": "video/webm",
  ".json": "application/json",
  ".txt": "text/plain",
};
export async function serve(review = false, preferredPort = 0) {
  const server = createServer(async (req, res) => {
    const respond = (code, ext, bytes) => {
      const compress = req.headers["accept-encoding"]?.includes("gzip") && /html|js|css|svg/.test(ext);
      res.writeHead(code, {
        "Content-Type": types[ext] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        ...(compress ? { "Content-Encoding": "gzip" } : {}),
      });
      res.end(compress ? gzipSync(bytes) : bytes);
    };
    try {
      const path = new URL(req.url, "http://local").pathname;
      if (path === "/robots.txt") return respond(404, ".txt", Buffer.from("Not found"));
      const root = path.startsWith("/clinical/")
        ? "dist"
        : review && path.startsWith("/review/")
          ? "review-output"
          : null;
      if (!root || !/^\/[a-zA-Z0-9._/-]+$/.test(path) || path.includes("..")) throw Error();
      const target = join(
        root,
        path.split("/").slice(2).join("/"),
        path.endsWith("/") ? "index.html" : "",
      );
      respond(200, extname(target), await readFile(target));
    } catch {
      respond(404, ".html", await readFile("dist/404.html").catch(() => Buffer.from("Not found")));
    }
  });
  server.listen(preferredPort, "127.0.0.1");
  try {
    await once(server, "listening");
  } catch (error) {
    if (!preferredPort || !["EADDRINUSE", "EACCES"].includes(error.code)) throw error;
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
  }
  return { url: "http://127.0.0.1:" + server.address().port, close: () => server.close() };
}
