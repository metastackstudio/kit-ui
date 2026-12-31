<script lang="ts">
  import {
    Button,
    createLiveOutcome,
    JobEntry,
    LiveOutcomeHost,
    type JobState,
  } from "../../lib/index.js";
  import DemoSection from "../DemoSection.svelte";

  const outcome = createLiveOutcome();
  const states: JobState[] = [
    "queued",
    "running",
    "succeeded",
    "failed",
    "cancelled",
    "needs-attention",
    "uncertain",
  ];
  let jobState = $state<JobState>("queued");
  let progress = $state(0);
  let dialogOpen = $state(true);
  let confirmation = $state(false);
  let summary = $state("");
  let checked = $state(false);
  let otherPage = $state(false);
  let detail = $derived(
    jobState === "uncertain"
      ? "The server may have accepted the upload. Check its status before retrying; retry only if it is safe."
      : jobState === "cancelled"
        ? "The queued upload was cancelled. Your file remains available."
        : jobState === "running"
          ? "The upload continues after this dialog closes."
          : "Your file remains available.",
  );

  function start() {
    progress = 0;
    checked = false;
    jobState = "running";
    outcome.clear("status");
  }
  function cancelQueued() {
    jobState = "cancelled";
    void outcome.announce("status", "Queued upload cancelled. Your file remains available.");
  }
  function stop() {
    confirmation = false;
    jobState = "uncertain";
    void outcome.announce(
      "status",
      "Upload stopped; outcome uncertain. Check the server before retrying.",
    );
  }
  function finishBulk() {
    summary = "Uploaded 1 of 2 files; 1 failed: Beta. Selection and draft retained for retry.";
    void outcome.announce("status", summary);
  }
</script>

<DemoSection
  title="Job and upload entries"
  description="Persistent plain-text status, with one shared progress indicator and one shell announcement owner."
>
  <div class="examples" data-demo="job-entry">
    <LiveOutcomeHost {outcome} />
    {#if dialogOpen}
      <div data-dialog>
        <p>Start an upload. Closing this panel leaves the queue running.</p>
        <Button label="Start upload" onclick={start} />
        <Button label="Close panel" onclick={() => (dialogOpen = false)} />
      </div>
    {/if}
    <Button
      label="Navigate to another page"
      onclick={() => {
        otherPage = true;
        dialogOpen = false;
      }}
    />
    {#if otherPage}<p data-page>Another page; the queue remains in the app shell.</p>{/if}
    <JobEntry
      name="Report upload"
      state={jobState}
      {detail}
      progress={jobState === "running"
        ? { label: "Report upload progress", value: progress, max: 100 }
        : undefined}
      action={jobState === "queued"
        ? { label: "Cancel queued upload", run: cancelQueued }
        : jobState === "running"
          ? { label: "Stop upload", run: () => (confirmation = true) }
          : undefined}
    />
    {#if jobState === "running"}
      <Button label="Advance upload" onclick={() => (progress = 60)} />
      <Button
        label="Simulate disconnect"
        onclick={() => {
          jobState = "uncertain";
          void outcome.announce(
            "status",
            "Upload disconnected; outcome uncertain. Check the server before retrying.",
          );
        }}
      />
    {/if}
    {#if confirmation}
      <div role="group" aria-label="Confirm stop upload">
        <p>
          Stopping may lose progress. The file remains available; the server may already have
          accepted it.
        </p>
        <Button label="Confirm stop upload" onclick={stop} />
        <Button label="Keep uploading" onclick={() => (confirmation = false)} />
      </div>
    {/if}
    {#if jobState === "uncertain"}
      <Button label="Check upload status" onclick={() => (checked = true)} />
      {#if checked}<p>Example status check: no upload found. It is safe to retry.</p>{/if}
    {/if}
    {#if jobState === "cancelled" || (jobState === "uncertain" && checked)}
      <Button label="Retry upload safely" onclick={start} />
    {/if}
    <Button label="Complete bulk example" onclick={finishBulk} />
    {#if summary}<p data-summary>{summary}</p>
      <p>Beta remains selected. Draft retained.</p>{/if}
    <h4>All text states</h4>
    {#each states as example (example)}
      <JobEntry name={`Example ${example}`} state={example} />
    {/each}
  </div>
</DemoSection>

<style>
  .examples {
    display: grid;
    gap: var(--space-4);
    width: 100%;
    max-width: 40rem;
  }
</style>
