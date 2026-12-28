<script lang="ts">
  import FolderBrowser from "../../../lib/components/FolderBrowser.svelte";
  import type { FolderBrowserEntry } from "../../../lib/components/folder-browser.js";

  const initialPath = "/workspace";
  let path = $state(initialPath);
  let text = $state(initialPath);
  let parent = $state<string | undefined>("/");
  let folders = $state<FolderBrowserEntry[]>([
    { name: "docs", path: "/workspace/docs" },
    { name: "src", path: "/workspace/src" },
  ]);
  let error = $state("");
  let failedTarget = initialPath;
  let request = 0;
  let edits = 0;

  async function loadFolders(next: string) {
    return {
      path: next,
      parent: next === "/" ? undefined : "/",
      folders: [
        { name: "docs", path: `${next}/docs` },
        { name: "src", path: `${next}/src` },
      ],
    };
  }

  async function browse(next: string) {
    const currentRequest = ++request;
    const editsAtRequest = edits;
    try {
      const result = await loadFolders(next);
      if (currentRequest !== request) return;
      path = result.path;
      parent = result.parent;
      folders = result.folders;
      if (edits === editsAtRequest) text = result.path;
      error = "";
    } catch {
      if (currentRequest !== request) return;
      failedTarget = next;
      error = "Could not load folders.";
    }
  }
</script>

<div style="max-width: 420px;">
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
    {error}
    onretry={() => browse(failedTarget)}
    onnavigate={browse}
  />
</div>
