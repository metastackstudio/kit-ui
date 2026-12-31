<script lang="ts">
  import AtSignIcon from "@lucide/svelte/icons/at-sign";
  import {
    Button,
    ColorInput,
    DatePicker,
    DateRangePicker,
    MentionTextarea,
    NumberInput,
    SearchInput,
    SelectDropdown,
    TextInput,
  } from "../../lib/index.js";
  import type { RangeSelection } from "../../lib/components/date-range.js";
  import DemoSection from "../DemoSection.svelte";

  let name = $state("");
  let email = $state("not-an-email");
  let query = $state("");
  let filtered = $state("");
  let saving = $state(false);
  let error = $state("");
  let formName = $state("North");
  let formSearch = $state("Find me");
  let formNumber = $state<number | null>(5);
  let formMention = $state("Draft");
  let formColor = $state("#336699");
  let formSelect = $state("one");
  let formDate = $state<string | null>("2026-06-15");
  let formRange = $state.raw<RangeSelection>({ mode: "relative", days: 7 });

  async function save(): Promise<void> {
    if (saving) return;
    const snapshot = {
      formName,
      formSearch,
      formNumber,
      formMention,
      formColor,
      formSelect,
      formDate,
      formRange,
    };
    saving = true;
    error = "";
    await new Promise((resolve) => setTimeout(resolve, 2500));
    void snapshot; // A real request sends the snapshot here.
    saving = false;
    error = "Could not save. Your changes are still here; try again.";
  }

  const emailInvalid = $derived(email.length > 0 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email));
</script>

<DemoSection
  title="TextInput"
  description="The bordered field primitive: compact 24px and 28px toolbar sizes plus a 36px-minimum form size, with focus and invalid states on the wrapper and prefix/suffix snippets inside the border."
  code={`<TextInput bind:value placeholder="Display name" />
<TextInput bind:value={email} type="email" invalid={emailInvalid} ariaLabel="Email">
  {#snippet prefix()}<AtSignIcon size="13" />{/snippet}
</TextInput>`}
>
  <div class="col">
    <label class="field">
      <span class="field__label">Display name</span>
      <TextInput bind:value={name} placeholder="Ada Lovelace" />
    </label>
    <label class="field">
      <span class="field__label">Email (validates)</span>
      <TextInput
        bind:value={email}
        type="email"
        invalid={emailInvalid}
        placeholder="you@example.com"
      >
        {#snippet prefix()}
          <AtSignIcon size="13" strokeWidth="2" aria-hidden="true" />
        {/snippet}
      </TextInput>
    </label>
    <div class="row">
      <TextInput size="sm" placeholder="sm (24px)" ariaLabel="Small example" />
      <TextInput size="md" placeholder="md (28px)" ariaLabel="Medium example" />
      <TextInput size="lg" placeholder="lg (36px minimum)" ariaLabel="Large form example" />
      <TextInput placeholder="disabled" disabled ariaLabel="Disabled example" />
    </div>
  </div>
</DemoSection>

<DemoSection
  title="Saving a form"
  description="The save locks only this form, preserves its values, and unlocks it after a simulated failure."
>
  <form
    class="col"
    onsubmit={(event) => {
      event.preventDefault();
      void save();
    }}
  >
    <TextInput bind:value={formName} readonly={saving} ariaLabel="Form name" />
    <SearchInput bind:value={formSearch} readonly={saving} ariaLabel="Form search" />
    <NumberInput bind:value={formNumber} readonly={saving} ariaLabel="Form number" />
    <MentionTextarea
      bind:value={formMention}
      readonly={saving}
      ariaLabel="Form description"
      search={() => []}
    />
    <ColorInput
      bind:value={formColor}
      busy={saving}
      ariaLabel="Form color"
      swatches={[{ value: "#ff0000", label: "Red" }]}
    />
    <SelectDropdown
      value={formSelect}
      busy={saving}
      title="Form choice"
      options={[
        { value: "one", label: "One" },
        { value: "two", label: "Two" },
      ]}
      onchange={(value) => (formSelect = value)}
    />
    <DatePicker
      value={formDate}
      busy={saving}
      ariaLabel="Form date"
      onchange={(value) => (formDate = value)}
    />
    <DateRangePicker
      selection={formRange}
      busy={saving}
      onSelect={(value) => (formRange = value)}
    />
    <Button type="submit" label="Save form" busy={saving} busyLabel="Save form, saving…" />
    <p role="status">{error}</p>
  </form>
</DemoSection>

<DemoSection
  title="SearchInput"
  description="TextInput preconfigured for filtering: search icon, a clear button that appears with content (Escape also clears), and an optional shortcut hint while empty."
  code={`<SearchInput bind:value={query} keys={["⌘", "K"]} block />
<SearchInput bind:value={filtered} size="sm" placeholder="Filter rows…" />`}
>
  <div class="col">
    <SearchInput bind:value={query} keys={["⌘", "K"]} block />
    <div class="row">
      <SearchInput
        bind:value={filtered}
        size="sm"
        placeholder="Filter rows…"
        ariaLabel="Filter rows"
      />
      <span class="readout">query: <code>{filtered || "—"}</code></span>
    </div>
  </div>
</DemoSection>

<style>
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: 100%;
    max-width: 420px;
  }

  .row {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    flex-wrap: wrap;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .field__label {
    font-size: var(--font-size-xs);
    font-weight: 600;
    color: var(--text-secondary);
  }

  .readout {
    font-size: var(--font-size-sm);
    color: var(--text-muted);
  }
</style>
