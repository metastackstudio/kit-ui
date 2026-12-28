<script lang="ts">
  import MentionTextarea from "../../../lib/components/MentionTextarea.svelte";
  import type { MentionOption } from "../../../lib/components/mention.js";

  let value = $state("");

  const issues = [
    { uid: "1", short_id: "KIT-101", title: "Fix markdown rendering", project_name: "kit-ui" },
    { uid: "2", short_id: "KIT-102", title: "Improve keyboard navigation", project_name: "kit-ui" },
    { uid: "3", short_id: "KIT-103", title: "Add dark mode", project_name: "kit-ui" },
  ];
  async function searchIssues(query: string): Promise<MentionOption[]> {
    const needle = query.trim().toLowerCase();
    return issues
      .filter((issue) => !needle || issue.title.toLowerCase().includes(needle))
      .map((issue) => ({
        id: issue.uid,
        insert: issue.short_id,
        label: issue.title,
        meta: issue.project_name,
      }));
  }
</script>

<MentionTextarea bind:value search={searchIssues} ariaLabel="Task description" />
