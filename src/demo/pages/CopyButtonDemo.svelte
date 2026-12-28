<script lang="ts">
  import { CopyButton, copyToClipboard } from "../../lib/index.js";
  import DemoSection from "../DemoSection.svelte";

  const apiKey = "sk_live_4f9a2c7b1e8d6a3f";

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function controlledCopy() {
    if (await copyToClipboard("controlled copy")) {
      copied = true;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => (copied = false), 1500);
    }
  }
</script>

<DemoSection
  title="Self-managed"
  description="Pass text and the button copies it and flashes a check mark on its own."
  code={`<CopyButton text="example-id-123" />`}
>
  <span>example-id-123</span>
  <CopyButton text="example-id-123" />
</DemoSection>

<DemoSection
  title="Controlled"
  description="Omit text and drive copied + onclick yourself, e.g. to copy computed content."
  code={`<CopyButton {copied} onclick={controlledCopy} />`}
>
  <CopyButton {copied} onclick={controlledCopy} />
  <span>copied: {copied}</span>
</DemoSection>

<DemoSection
  title="Inside a disabled input"
  description="Place CopyButton beside a disabled field so its value stays read-only but one click away from copying."
  code={`<label>
  API key
  <span class="copy-field">
    <input type="text" value={apiKey} disabled aria-label="API key" />
    <CopyButton text={apiKey} ariaLabel="Copy API key" />
  </span>
</label>`}
>
  <div class="demo-copy-field">
    <span class="demo-copy-field__label">API key</span>
    <div class="demo-copy-field__control">
      <input type="text" value={apiKey} disabled aria-label="API key" />
      <CopyButton text={apiKey} ariaLabel="Copy API key" copiedAriaLabel="Copied API key" />
    </div>
  </div>
</DemoSection>

<style>
  .demo-copy-field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    width: min(100%, 420px);
  }

  .demo-copy-field__label {
    color: var(--text-secondary);
    font-size: var(--font-size-xs);
    font-weight: 600;
  }

  .demo-copy-field__control {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-width: 0;
    padding: 0 var(--space-3) 0 var(--space-4);
    border: var(--border-width) solid var(--border-control);
    border-radius: var(--radius-md);
    background: var(--bg-inset);
  }

  .demo-copy-field__control input {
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

  .demo-copy-field__control input:disabled {
    -webkit-text-fill-color: var(--text-secondary);
  }
</style>
