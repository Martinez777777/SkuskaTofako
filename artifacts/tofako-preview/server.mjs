import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = dirname(fileURLToPath(import.meta.url));
const siteRoot = resolve(
  appDir,
  process.argv.includes("--dist") ? "dist/public" : "site",
);
const port = Number(process.env.PORT ?? 5000);

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end("Method not allowed");
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`)
        .pathname,
    );
  } catch {
    res.writeHead(400).end("Bad request");
    return;
  }

  if (
    pathname.includes("\0") ||
    pathname.split("/").some((segment) => segment.startsWith(".")) ||
    /\.(?:php\d*|phtml|phar)$/i.test(pathname)
  ) {
    res.writeHead(404).end("Not found");
    return;
  }

  let filePath = resolve(siteRoot, `.${pathname}`);
  if (filePath !== siteRoot && !filePath.startsWith(`${siteRoot}${sep}`)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = resolve(filePath, "index.html");
  }

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    if (extname(pathname)) {
      res.writeHead(404).end("Not found");
      return;
    }
    filePath = resolve(siteRoot, "index.html");
  }

  const extension = extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Cache-Control": extension === ".html" ? "no-cache" : "public, max-age=3600",
    "Content-Length": statSync(filePath).size,
    "Content-Type": mimeTypes[extension] ?? "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
  });

  if (req.method === "HEAD") {
    res.end();
    return;
  }

  createReadStream(filePath).pipe(res);
}).listen(port, "0.0.0.0", () => {
  process.stdout.write(`Tofako preview listening on ${port}\n`);
});
