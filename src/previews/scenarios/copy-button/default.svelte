<script lang="ts">
  import CopyButton from "../../../lib/components/CopyButton.svelte";

  const sessionId = "sess_7f3a91";
  const apiKey = "sk_live_4f9a2c7b1e8d6a3f";
</script>

<div class="stack">
  <div class="field">
    <span class="field__label">Session ID</span>
    <div class="value-row">
      <code>{sessionId}</code>
      <CopyButton
        text={sessionId}
        ariaLabel="Copy session ID"
        copiedAriaLabel="Copied session ID"
      />
    </div>
  </div>

  <div class="field">
    <span class="field__label">API key</span>
    <div class="copy-field">
      <input type="text" value={apiKey} disabled aria-label="API key" />
      <CopyButton text={apiKey} ariaLabel="Copy API key" copiedAriaLabel="Copied API key" />
    </div>
  </div>
</div>

<style>
  .stack {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: min(100%, 420px);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }

  .field__label {
    color: var(--text-secondary);
    font-size: var(--font-size-xs);
    font-weight: 600;
  }

  .value-row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 0;
  }

  code {
    overflow: hidden;
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: var(--font-size-sm);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .copy-field {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-width: 0;
    padding: 0 var(--space-3) 0 var(--space-4);
    border: var(--border-width) solid var(--border-control);
    border-radius: var(--radius-md);
    background: var(--bg-inset);
  }

  .copy-field input {
    flex: 1;
    min-width: 0;
    height: var(--control-height);
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
    outline: none;
  }

  .copy-field input:disabled {
    opacity: 1;
    -webkit-text-fill-color: var(--text-secondary);
  }
</style>
