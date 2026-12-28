// Builds the demo + docs site and serves dist/ for the docs Playwright suite.
import path from "node:path";

const root = path.resolve(import.meta.dir, "..");
const port = Number(process.env["KIT_UI_TEST_PORT"] ?? "4173");

const build = Bun.spawnSync(["bun", "run", "build:vercel"], {
  cwd: root,
  stdout: "inherit",
  stderr: "inherit",
});
if (build.exitCode !== 0) process.exit(build.exitCode ?? 1);

const dist = path.join(root, "dist");
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".webm": "video/webm",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};

Bun.serve({
  port,
  hostname: "127.0.0.1",
  async fetch(request) {
    const url = new URL(request.url);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    const filePath = path.resolve(dist, `.${pathname}`);
    if (!filePath.startsWith(`${dist}${path.sep}`) && filePath !== path.join(dist, "index.html")) {
      return new Response("Not found", { status: 404 });
    }
    let file = Bun.file(filePath);
    if (!(await file.exists()) && !path.extname(filePath)) {
      file = Bun.file(`${filePath}/index.html`);
    }
    if (!(await file.exists())) return new Response("Not found", { status: 404 });
    const ext = path.extname(file.name ?? filePath);
    const headers: Record<string, string> = {
      "content-type": MIME[ext] ?? file.type ?? "application/octet-stream",
      "cache-control": "no-store",
    };
    if (ext === ".md" || ext === ".txt") headers["content-disposition"] = "inline";
    return request.method === "HEAD"
      ? new Response(null, { headers })
      : new Response(file, { headers });
  },
});

console.log(`docs tests: serving ${dist} at http://127.0.0.1:${port}`);
