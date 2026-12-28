<script lang="ts">
  import FindBar from "../../../lib/components/FindBar.svelte";

  const lines = [
    "Read src/lib/stores/session.svelte.ts",
    "Edit src/lib/components/DateRangePicker.svelte",
    "Bash bun run check",
    "Read docs/components/date-range-picker.md",
    "Edit src/lib/components/FindBar.svelte",
    "Bash bun test checks/rules.test.ts",
  ];

  function createFindState(initialQuery: string, initialAutofocus: boolean) {
    let visible = $state(true);
    let query = $state(initialQuery);
    let currentIndex = $state(0);
    let autofocus = $state(initialAutofocus);
    const matches = $derived.by(() => {
      const q = query.trim().toLowerCase();
      if (!visible || !q) return [];
      return lines.flatMap((line, index) => (line.toLowerCase().includes(q) ? [index] : []));
    });
    const safeIndex = $derived(
      matches.length === 0 ? 0 : Math.min(currentIndex, matches.length - 1),
    );
    return {
      get visible() {
        return visible;
      },
      set visible(value: boolean) {
        visible = value;
      },
      get query() {
        return query;
      },
      set query(value: string) {
        query = value;
      },
      get matches() {
        return matches;
      },
      get safeIndex() {
        return safeIndex;
      },
      get activeLine() {
        return matches.length > 0 ? matches[safeIndex] : -1;
      },
      get autofocus() {
        return autofocus;
      },
      set autofocus(value: boolean) {
        autofocus = value;
      },
      reset() {
        currentIndex = 0;
      },
      next() {
        if (matches.length > 0) currentIndex = (safeIndex + 1) % matches.length;
      },
      prev() {
        if (matches.length > 0) currentIndex = (safeIndex - 1 + matches.length) % matches.length;
      },
    };
  }

  const pinned = createFindState("", true);
  // Only the pinned bar autofocuses on mount; the floating bar focuses once reopened.
  const floating = createFindState("read", false);
</script>

<div class="stack">
  <div class="example">
    <span class="example__label">Pinned strip</span>
    <div class="pane">
      {#if pinned.visible}
        <FindBar
          bind:query={pinned.query}
          autofocus={pinned.autofocus}
          matchCount={pinned.matches.length}
          currentIndex={pinned.safeIndex}
          onnext={() => pinned.next()}
          onprev={() => pinned.prev()}
          onclose={() => (pinned.visible = false)}
          oninput={() => pinned.reset()}
        />
      {:else}
        <button type="button" class="reopen" onclick={() => (pinned.visible = true)}>
          Reopen find bar
        </button>
      {/if}
      <ul class="lines">
        {#each lines as line, index (line)}
          <li
            class:match={pinned.matches.includes(index)}
            class:current={index === pinned.activeLine}
          >
            {line}
          </li>
        {/each}
      </ul>
    </div>
  </div>

  <div class="example">
    <span class="example__label">Floating card over content</span>
    <div class="pane pane--floating" class:pane--bar-open={floating.visible}>
      {#if floating.visible}
        <FindBar
          variant="floating"
          autofocus={floating.autofocus}
          bind:query={floating.query}
          matchCount={floating.matches.length}
          currentIndex={floating.safeIndex}
          onnext={() => floating.next()}
          onprev={() => floating.prev()}
          onclose={() => (floating.visible = false)}
          oninput={() => floating.reset()}
        />
      {:else}
        <button
          type="button"
          class="reopen"
          onclick={() => {
            floating.autofocus = true;
            floating.visible = true;
          }}
        >
          Reopen floating find bar
        </button>
      {/if}
      <ul class="lines">
        {#each lines as line, index (line)}
          <li
            class:match={floating.matches.includes(index)}
            class:current={index === floating.activeLine}
          >
            {line}
          </li>
        {/each}
      </ul>
    </div>
  </div>
</div>

<style>
  .stack {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    width: min(100%, 560px);
  }

  .example {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .example__label {
    color: var(--text-secondary);
    font-size: var(--font-size-xs);
    font-weight: 600;
  }

  .pane {
    position: relative;
    overflow: hidden;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    background: var(--bg-surface);
  }

  .pane--floating.pane--bar-open {
    padding-top: 52px;
  }

  .reopen {
    width: 100%;
    padding: var(--space-3) var(--space-5);
    border: 0;
    border-bottom: 1px solid var(--border-muted);
    background: transparent;
    color: var(--text-secondary);
    font: inherit;
    font-size: var(--font-size-sm);
    text-align: left;
    cursor: pointer;
  }

  .reopen:hover {
    background: var(--bg-surface-hover);
    color: var(--text-primary);
  }

  .lines {
    margin: 0;
    padding: var(--space-2) 0;
    list-style: none;
  }

  .lines li {
    padding: var(--space-1) var(--space-5);
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
  }

  .lines li.match {
    background: color-mix(in srgb, var(--accent-amber) 12%, transparent);
  }

  .lines li.current {
    background: color-mix(in srgb, var(--accent-amber) 32%, transparent);
    color: var(--text-primary);
  }
</style>
