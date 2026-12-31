<script lang="ts">
  import { CopyButton, copyToClipboard } from "../../lib/index.js";
  import DemoSection from "../DemoSection.svelte";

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
  description="Pass text and the button copies it, flashes a check mark, and announces the result."
  code={`<CopyButton text="example-id-123" />`}
>
  <span>example-id-123</span>
  <CopyButton
    text="example-id-123"
    copiedLabel="Example ID copied"
    failedLabel="Could not copy example ID"
  />
</DemoSection>

<DemoSection
  title="Controlled"
  description="Omit text and drive copied + onclick yourself, e.g. to copy computed content."
  code={`<CopyButton {copied} onclick={controlledCopy} />`}
>
  <CopyButton {copied} onclick={controlledCopy} />
  <span>copied: {copied}</span>
</DemoSection>
