<script lang="ts">
  import FolderBrowser from "../../../lib/components/FolderBrowser.svelte";
  import type { FolderBrowserEntry } from "../../../lib/components/folder-browser.js";

  const ROOT = "/Users/ada/projects/acme";
  const tree: Record<string, string[]> = {
    "/Users/ada/projects": ["acme", "internal-tools"],
    [ROOT]: ["apps", "docs", "infra", "packages", "scripts", "tests", ".github", ".vscode"],
    [`${ROOT}/apps`]: ["desktop", "web"],
    [`${ROOT}/apps/desktop`]: ["src", "tests"],
    [`${ROOT}/apps/desktop/src`]: ["components", "routes"],
    [`${ROOT}/apps/desktop/src/components`]: [],
    [`${ROOT}/apps/desktop/src/routes`]: [],
    [`${ROOT}/apps/desktop/tests`]: [],
    [`${ROOT}/apps/web`]: ["public", "src"],
    [`${ROOT}/apps/web/public`]: [],
    [`${ROOT}/apps/web/src`]: ["components", "pages"],
    [`${ROOT}/apps/web/src/components`]: [],
    [`${ROOT}/apps/web/src/pages`]: [],
    [`${ROOT}/docs`]: ["architecture", "guides", "reference"],
    [`${ROOT}/docs/architecture`]: [],
    [`${ROOT}/docs/guides`]: ["getting-started", "operations"],
    [`${ROOT}/docs/guides/getting-started`]: [],
    [`${ROOT}/docs/guides/operations`]: [],
    [`${ROOT}/docs/reference`]: [],
    [`${ROOT}/infra`]: ["kubernetes", "terraform"],
    [`${ROOT}/infra/kubernetes`]: ["production", "staging"],
    [`${ROOT}/infra/kubernetes/production`]: [],
    [`${ROOT}/infra/kubernetes/staging`]: [],
    [`${ROOT}/infra/terraform`]: ["modules", "environments"],
    [`${ROOT}/infra/terraform/modules`]: [],
    [`${ROOT}/infra/terraform/environments`]: [],
    [`${ROOT}/packages`]: ["config", "ui", "utils"],
    [`${ROOT}/packages/config`]: [],
    [`${ROOT}/packages/ui`]: ["components", "tokens"],
    [`${ROOT}/packages/ui/components`]: [],
    [`${ROOT}/packages/ui/tokens`]: [],
    [`${ROOT}/packages/utils`]: [],
    [`${ROOT}/scripts`]: ["release", "verify"],
    [`${ROOT}/scripts/release`]: [],
    [`${ROOT}/scripts/verify`]: [],
    [`${ROOT}/tests`]: ["e2e", "fixtures", "unit"],
    [`${ROOT}/tests/e2e`]: [],
    [`${ROOT}/tests/fixtures`]: [],
    [`${ROOT}/tests/unit`]: [],
    [`${ROOT}/.github`]: ["ISSUE_TEMPLATE", "workflows"],
    [`${ROOT}/.github/ISSUE_TEMPLATE`]: [],
    [`${ROOT}/.github/workflows`]: [],
    [`${ROOT}/.vscode`]: [],
    "/Users/ada/projects/internal-tools": ["scripts"],
    "/Users/ada/projects/internal-tools/scripts": [],
  };

  function entriesFor(path: string): FolderBrowserEntry[] {
    return (tree[path] ?? []).map((name) => ({ name, path: `${path}/${name}` }));
  }

  function parentOf(path: string): string | undefined {
    const index = path.lastIndexOf("/");
    return index <= 0 ? undefined : path.slice(0, index);
  }

  let path = $state(ROOT);
  let parent = $state<string | undefined>(parentOf(ROOT));
  let folders = $state<FolderBrowserEntry[]>(entriesFor(ROOT));
  let text = $state(ROOT);
  let showHidden = $state(false);
  let error = $state("");
  let edits = $state(0);

  function browse(next: string): void {
    const target = next.replace(/\/+$/, "") || "/";
    const names = tree[target];
    if (!names) {
      error = `No such folder: ${target}`;
      return;
    }
    error = "";
    path = target;
    parent = parentOf(target);
    folders = entriesFor(target);
    text = target;
  }
</script>

<div class="host">
  <FolderBrowser
    {path}
    {parent}
    {folders}
    bind:text={
      () => text,
      (value) => {
        text = value;
        edits++;
      }
    }
    bind:showHidden
    {error}
    onnavigate={browse}
  />
  <p class="readout" aria-live="polite">
    {path} · {folders.length} folders · {edits} edits
  </p>
</div>

<style>
  .host {
    width: min(100%, 460px);
  }

  .readout {
    margin: var(--space-3) 0 0;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
</style>
