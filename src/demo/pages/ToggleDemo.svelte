<script lang="ts">
  import { Button, Toggle } from "../../lib/index.js";
  import DemoSection from "../DemoSection.svelte";

  let notifications = $state(true);
  let autoSync = $state(false);

  let saving = $state(false);
  let savedChoice = $state(false);
  let saveError = $state("");
  function rejectChoice(next: boolean) {
    if (saving) return;
    saving = true;
    savedChoice = next;
    saveError = "";
    setTimeout(() => {
      savedChoice = false;
      saving = false;
      saveError = "Could not save. The choice was restored; try again.";
    }, 1200);
  }

  let submitted = $state("");
  function submitForm(event: SubmitEvent) {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    submitted = `submitted: ${[...data.entries()].map(([k, v]) => `${k}=${v}`).join("&")}`;
  }
</script>

<DemoSection
  title="Basic"
  description="Forge's diff-toolbar switch, consolidated: 36×20 track, 16px knob, accent on-state, role=switch semantics on a real input."
  code={`<Toggle bind:checked={notifications} label="Desktop notifications" />`}
>
  <div class="col">
    <Toggle bind:checked={notifications} label="Desktop notifications" />
    <Toggle bind:checked={autoSync} label="Auto-sync" />
    <Toggle checked disabled label="Locked on (disabled)" />
    <Toggle disabled label="Locked off (disabled)" />
  </div>
</DemoSection>

<DemoSection
  title="Settings row"
  description="Label-left settings rows keep their own layout and pass ariaLabel to a bare Toggle — the pattern SettingsLayout uses."
  code={`<div class="row">
  <span>
    <span class="row__label">Auto-sync</span>
    <span class="row__hint">Poll providers every few minutes.</span>
  </span>
  <Toggle bind:checked={autoSync} ariaLabel="Auto-sync" />
</div>`}
>
  <div class="rows">
    <div class="row">
      <span class="row__text">
        <span class="row__label">Auto-sync</span>
        <span class="row__hint">Poll providers every few minutes.</span>
      </span>
      <Toggle bind:checked={autoSync} ariaLabel="Auto-sync" />
    </div>
    <div class="row">
      <span class="row__text">
        <span class="row__label">Desktop notifications</span>
        <span class="row__hint">Alert when a session needs you.</span>
      </span>
      <Toggle bind:checked={notifications} ariaLabel="Desktop notifications" />
    </div>
  </div>
</DemoSection>

<DemoSection
  title="Form contract"
  description="A real checkbox input under the switch: name submits the native default value ('on'), and required blocks submission while off."
  code={`<form onsubmit={submitForm}>
  <Toggle name="sync" required label="Enable sync to continue (required)" />
  <Button type="submit" size="sm" label="Submit" />
</form>`}
>
  <form class="col" onsubmit={submitForm}>
    <Toggle name="sync" required label="Enable sync to continue (required)" />
    <div>
      <Button type="submit" size="sm" label="Submit" />
    </div>
    <span class="form-result" data-testid="toggle-form-result">{submitted}</span>
  </form>
</DemoSection>

<DemoSection
  title="Saving a choice"
  description="A guarded choice keeps its value and focus while saving, even if the form is reset."
  code={`<Toggle checked busy label="Busy switch" />`}
>
  <form class="col">
    <Toggle checked busy label="Busy switch" />
    <Toggle
      checked={savedChoice}
      busy={saving}
      label="Save digest"
      ariaDescribedby="toggle-digest-error"
      onchange={rejectChoice}
    />
    <div>
      <Button type="reset" size="sm" label="Reset" />
    </div>
    <span id="toggle-digest-error" role="alert">{saveError}</span>
  </form>
</DemoSection>

<style>
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .form-result {
    font-size: var(--font-size-xs);
    font-family: var(--font-mono);
    color: var(--text-muted);
    min-height: 1em;
  }

  .rows {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: min(420px, 100%);
  }

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-6);
  }

  .row__text {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .row__label {
    font-size: var(--font-size-md);
    color: var(--text-primary);
  }

  .row__hint {
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
</style>
