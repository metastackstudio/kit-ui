// Development docs workflow: build the previews once, then watch-build the
// previews bundle while Zensical serves the docs. A small local proxy serves
// the Markdown twins and /llms.txt beside Zensical's output, so the document
// header actions behave the same way as the production docs build.
import { readFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateLlmsTxt, markdownTwinPath, navMarkdownSources } from "./postprocess-docs";
import { stripFrontMatter } from "./preview-metadata";

const root = fileURLToPath(new URL("..", import.meta.url));
const configPath = path.join(root, "zensical.toml");
const docsDir = path.join(root, "docs");

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const port = (probe.address() as net.AddressInfo).port;
      probe.close(() => resolve(port));
    });
  });
}

const env = { ...process.env, KIT_UI_PREVIEWS_BASE: "/assets/previews/" };

const initial = Bun.spawnSync(["bun", "run", "previews:build"], {
  cwd: root,
  env,
  stdout: "inherit",
  stderr: "inherit",
});
if (initial.exitCode !== 0) process.exit(initial.exitCode ?? 1);

const watch = Bun.spawn(["bun", "run", "previews:watch"], {
  cwd: root,
  env,
  stdout: "inherit",
  stderr: "inherit",
});

const zensicalPort = await freePort();
const zensical = Bun.spawn(
  [
    "uv",
    "run",
    "--frozen",
    "--no-dev",
    "zensical",
    "serve",
    "--config-file",
    "zensical.toml",
    "--dev-addr",
    `127.0.0.1:${zensicalPort}`,
  ],
  { cwd: root, stdout: "inherit", stderr: "inherit" },
);

const configText = readFileSync(configPath, "utf8");
const twinFiles = new Map<string, string>();
for (const source of navMarkdownSources(configText)) {
  const file = path.join(docsDir, source);
  twinFiles.set(`/docs/${source}`, file);
  twinFiles.set(`/docs/${markdownTwinPath(source)}`, file);
}

const docsPort = Number(process.env["KIT_UI_DOCS_PORT"] ?? "8000");
const server = Bun.serve({
  port: docsPort,
  hostname: "127.0.0.1",
  async fetch(request) {
    const url = new URL(request.url);
    const pathname = decodeURIComponent(url.pathname);
    if (pathname === "/llms.txt") {
      return new Response(generateLlmsTxt(readFileSync(configPath, "utf8"), docsDir), {
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "content-disposition": "inline",
          "cache-control": "no-store",
        },
      });
    }
    const twinFile = twinFiles.get(pathname);
    if (twinFile) {
      const file = Bun.file(twinFile);
      if (await file.exists()) {
        return new Response(stripFrontMatter(await file.text()), {
          headers: {
            "content-type": "text/markdown; charset=utf-8",
            "content-disposition": "inline",
            "cache-control": "no-store",
          },
        });
      }
    }
    const headers = new Headers(request.headers);
    headers.delete("host");
    headers.delete("content-length");
    try {
      const response = await fetch(
        new URL(url.pathname + url.search, `http://127.0.0.1:${zensicalPort}`),
        {
          method: request.method,
          headers,
          body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
          redirect: "manual",
        },
      );
      const responseHeaders = new Headers(response.headers);
      responseHeaders.delete("content-encoding");
      responseHeaders.delete("content-length");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders,
      });
    } catch {
      return new Response("zensical dev server is not ready yet", {
        status: 502,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
  },
});
console.log(`docs dev: serving http://localhost:${docsPort} (zensical on ${zensicalPort})`);

const shutdown = () => {
  watch.kill();
  zensical.kill();
  void server.stop(true);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

const exitCode = await Promise.race([watch.exited, zensical.exited]);
shutdown();
process.exit(exitCode);
