// Development docs workflow: build the previews once, then watch-build the
// previews bundle while Zensical serves the docs. `zensical serve` serves the
// docs at the root, so previews use the /assets/previews/ base in dev.
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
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
const zensical = Bun.spawn(
  ["uv", "run", "--frozen", "--no-dev", "zensical", "serve", "--config-file", "zensical.toml"],
  { cwd: root, stdout: "inherit", stderr: "inherit" },
);

const shutdown = () => {
  watch.kill();
  zensical.kill();
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

const exitCode = await Promise.race([watch.exited, zensical.exited]);
shutdown();
process.exit(exitCode);
