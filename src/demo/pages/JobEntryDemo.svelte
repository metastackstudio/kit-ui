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

  let detail = $derived.by(() => {
    if (jobState === "queued") return "Quarterly report.pdf is waiting in the queue.";
    if (jobState === "running") {
      return "Uploading Quarterly report.pdf. This entry stays here if you close the dialog or leave the page.";
    }
    if (jobState === "cancelled")
      return "Queued upload cancelled. Quarterly report.pdf is still available.";
    if (jobState === "uncertain") {
      return checked
        ? "Status check found no upload. It is safe to retry."
        : "Stopped mid-upload. The server may already have accepted Quarterly report.pdf; check its status before retrying.";
    }
    return "";
  });

  let hint = $derived.by(() => {
    if (jobState === "queued") {
      return dialogOpen
        ? "Next: start the upload in the dialog, or cancel the queued job on the entry."
        : "Next: reopen the upload dialog to start the job, or cancel the queued job on the entry.";
    }
    if (jobState === "running") {
      return "Next: advance the upload, or stop it to see the uncertain-outcome flow.";
    }
    if (jobState === "cancelled") return "Next: retry safely to start a new attempt from 0%.";
    if (jobState === "uncertain") {
      return checked
        ? "The server check found nothing to resume. Retry safely to start a new attempt."
        : "Next: check upload status before deciding whether a retry is safe.";
    }
    return "";
  });

  function start() {
    progress = 0;
    checked = false;
    jobState = "running";
    dialogOpen = false;
    otherPage = false;
    outcome.clear("status");
  }
  function cancelQueued() {
    jobState = "cancelled";
    void outcome.announce(
      "status",
      "Queued upload cancelled. Quarterly report.pdf remains available.",
    );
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
  function clearBulk() {
    summary = "";
  }
</script>

<div data-demo="job-entry">
  <LiveOutcomeHost {outcome} />

  <DemoSection
    title="Try an upload"
    description="Start in the upload dialog. Accepting the upload closes the dialog and hands the job to the persistent queue entry below. The entry stays in the app shell when you navigate away."
  >
    <div class="flow">
      <div class="step">
        <p class="step-label">1 · Upload dialog</p>
        {#if dialogOpen}
          <div class="dialog" data-dialog>
            <h4 class="dialog-title">Upload “Quarterly report.pdf”</h4>
            <p class="dialog-copy">
              Starting the upload closes this dialog as soon as the queue accepts the job.
            </p>
            <div class="row">
              <Button label="Start upload" onclick={start} />
              <Button label="Close dialog" onclick={() => (dialogOpen = false)} />
            </div>
          </div>
        {:else}
          <div class="placeholder">
            <p>Dialog closed. The queue entry below is still available.</p>
            <Button label="Reopen upload dialog" onclick={() => (dialogOpen = true)} />
          </div>
        {/if}
      </div>

      <div class="step">
        <p class="step-label">2 · Persistent queue entry (app shell)</p>
        <JobEntry
          name="Quarterly report.pdf"
          state={jobState}
          {detail}
          progress={jobState === "running"
            ? {
                label: "Quarterly report upload progress",
                value: progress,
                max: 100,
                valueText: `${progress}% uploaded`,
              }
            : undefined}
          action={jobState === "queued"
            ? { label: "Cancel queued upload", run: cancelQueued }
            : jobState === "running"
              ? { label: "Stop upload", run: () => (confirmation = true) }
              : undefined}
        />
        {#if jobState === "running"}
          <div class="row controls">
            <Button label="Advance upload to 60%" onclick={() => (progress = 60)} />
            <Button
              label="Simulate connection drop"
              onclick={() => {
                jobState = "uncertain";
                void outcome.announce(
                  "status",
                  "Connection dropped; outcome uncertain. Check the server before retrying.",
                );
              }}
            />
          </div>
        {/if}
        {#if confirmation}
          <div class="confirm" role="group" aria-label="Confirm stop upload">
            <p>
              Stopping may lose progress. Quarterly report.pdf remains available; the server may
              already have accepted it.
            </p>
            <div class="row">
              <Button label="Confirm stop upload" onclick={stop} />
              <Button label="Keep uploading" onclick={() => (confirmation = false)} />
            </div>
          </div>
        {/if}
        {#if jobState === "cancelled"}
          <div class="row controls">
            <Button label="Retry upload safely" onclick={start} />
          </div>
        {/if}
        {#if jobState === "uncertain"}
          <div class="row controls">
            {#if !checked}
              <Button label="Check upload status" onclick={() => (checked = true)} />
            {:else}
              <p class="status-note" data-status-check>
                Server check: no upload found. Retrying is safe.
              </p>
              <Button label="Retry upload safely" onclick={start} />
            {/if}
          </div>
        {/if}
        {#if hint}<p class="hint" data-hint>{hint}</p>{/if}
      </div>

      <div class="step">
        <p class="step-label">3 · Leave the page</p>
        <div class="row">
          <Button
            label="Navigate to another page"
            onclick={() => {
              otherPage = true;
              dialogOpen = false;
            }}
          />
          {#if otherPage}<Button
              label="Return to upload page"
              onclick={() => (otherPage = false)}
            />{/if}
        </div>
        {#if otherPage}
          <p class="page-note" data-page>
            You are now on another page. The queue entry in step 2 stays mounted in the app shell,
            so its progress and result remain available.
          </p>
        {/if}
      </div>
    </div>
  </DemoSection>

  <DemoSection
    title="Bulk upload result"
    description="A bulk upload announces one aggregate summary and keeps failed work available for retry. This example uploads two files; Beta fails."
  >
    <div class="stack">
      <div class="row">
        <Button label="Run bulk upload (1 fails)" onclick={finishBulk} />
        {#if summary}<Button label="Clear bulk result" onclick={clearBulk} />{/if}
      </div>
      {#if summary}
        <div class="bulk-grid">
          <JobEntry name="Alpha.pdf" state="succeeded" detail="Uploaded." />
          <JobEntry
            name="Beta.pdf"
            state="failed"
            detail="Upload failed. Beta.pdf remains selected and its draft is kept for retry."
          />
        </div>
        <p class="summary" data-summary>{summary}</p>
        <p class="status-note">Beta remains selected. Draft retained.</p>
      {/if}
    </div>
  </DemoSection>

  <DemoSection
    title="State reference"
    description="All seven text states JobEntry supports. State is always written out in text, never shown by color alone."
  >
    <div class="state-grid">
      {#each states as example (example)}
        <JobEntry name={`Example ${example}`} state={example} />
      {/each}
    </div>
  </DemoSection>
</div>

<style>
  .flow,
  .stack {
    display: grid;
    gap: var(--space-5);
    width: 100%;
    max-width: 44rem;
  }
  .step {
    display: grid;
    gap: var(--space-3);
    min-width: 0;
  }
  .step-label {
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
  }
  .dialog,
  .placeholder,
  .confirm {
    display: grid;
    gap: var(--space-3);
    padding: var(--space-4);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    background: var(--bg-inset);
  }
  .placeholder {
    border-style: dashed;
  }
  .dialog-title {
    margin: 0;
    font-size: var(--font-size-md);
    font-weight: var(--font-weight-semibold);
  }
  .dialog-copy,
  .confirm p,
  .placeholder p,
  .status-note,
  .page-note,
  .summary,
  .hint {
    margin: 0;
    font-size: var(--font-size-sm);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
  }
  .controls {
    padding-inline-start: var(--space-2);
  }
  .hint {
    color: var(--text-secondary);
  }
  .page-note {
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    background: var(--bg-inset);
  }
  .bulk-grid,
  .state-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
    gap: var(--space-4);
    width: 100%;
  }
  .state-grid {
    max-width: 46rem;
  }
  .summary {
    font-weight: var(--font-weight-semibold);
  }
</style>
