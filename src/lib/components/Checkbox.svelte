<script lang="ts">
  import { untrack, type Snippet } from "svelte";

  interface Props {
    /** Checked state (bindable). */
    checked?: boolean;
    /** Tri-state "some children selected" dash (Forge's TreeCheckbox).
     * Purely visual on top of `checked`; the consumer owns clearing it. */
    indeterminate?: boolean;
    disabled?: boolean;
    /** Guard changes while saving without removing focus. */
    busy?: boolean;
    /** Visible progress text. */
    busyLabel?: string;
    /** Label text after the box; use `children` for rich label content. */
    label?: string | undefined;
    id?: string;
    name?: string;
    /** Submitted form value when checked (native default "on"). */
    value?: string;
    /** Native constraint validation — the form won't submit unchecked. */
    required?: boolean;
    /** Accessible name when there is no visible label. */
    ariaLabel?: string;
    /** Points at hint/error text elsewhere in the form. */
    ariaDescribedby?: string;
    /** Called with the new checked state. A form reset also calls it. */
    onchange?: (checked: boolean) => void;
    class?: string;
    children?: Snippet;
  }

  let {
    checked = $bindable(false),
    indeterminate = false,
    disabled = false,
    busy = false,
    busyLabel = "Saving…",
    label = undefined,
    id = undefined,
    name = undefined,
    value = undefined,
    required = false,
    ariaLabel = undefined,
    ariaDescribedby = undefined,
    onchange = undefined,
    class: className = "",
    children,
  }: Props = $props();

  // The checkbox state at mount is what a form reset returns to, as the
  // `checked` attribute is for a native checkbox.
  const initialChecked = untrack(() => checked);

  // A form reset restores the input without a change event. Read the native
  // reset after it has happened (the reset event fires first), and keep the
  // saved state while a save is in progress.
  function syncOnReset(input: HTMLInputElement) {
    const form = input.form;
    if (!form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onReset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (busy) {
          presses += 1;
          return;
        }
        const next = input.checked;
        if (next !== checked) {
          checked = next;
          onchange?.(next);
        }
        presses += 1;
      });
    };
    form.addEventListener("reset", onReset);
    return () => {
      clearTimeout(timer);
      form.removeEventListener("reset", onReset);
    };
  }

  // The browser has already moved the check and cleared the dash. When the
  // app's binding refuses the change, the value stays the same and nothing
  // else would put them back. An effect, so that it does not read the binding
  // of a checkbox that the change removed.
  let inputEl = $state<HTMLInputElement>();
  let presses = $state(0);
  $effect(() => {
    void presses;
    if (!inputEl) return;
    inputEl.checked = checked;
    inputEl.indeterminate = indeterminate && !checked;
  });

  // What bind:checked reads and writes. A form reset writes the native default,
  // so this guards that path while busy as well.
  const chosen = {
    get value(): boolean {
      return checked;
    },
    set value(next) {
      if (busy || next === checked) {
        presses += 1;
        return;
      }
      checked = next;
      onchange?.(next);
      presses += 1;
    },
  };
</script>

<label class={["kit-checkbox", className]} class:kit-checkbox--disabled={disabled}>
  <input
    bind:this={inputEl}
    class="kit-checkbox__input"
    type="checkbox"
    bind:checked={chosen.value}
    defaultChecked={initialChecked}
    {disabled}
    {id}
    {name}
    {value}
    {required}
    aria-disabled={busy ? "true" : undefined}
    onclick={(event) => {
      if (busy) {
        event.preventDefault();
        event.stopPropagation();
      }
    }}
    onkeydown={(event) => {
      if (busy && event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
      }
    }}
    aria-label={ariaLabel}
    aria-describedby={ariaDescribedby}
    {@attach syncOnReset}
    {@attach (el) => {
      // `indeterminate` is a DOM property, not an attribute — sync it so
      // the :indeterminate pseudo-class (which draws the dash) tracks the
      // prop. Attachments re-run when their dependencies change.
      el.indeterminate = indeterminate && !checked;
    }}
  />
  <span class="kit-checkbox__box" aria-hidden="true">
    <svg class="kit-checkbox__glyph kit-checkbox__glyph--check" viewBox="0 0 16 16" fill="none">
      <path d="M4 8.5l2.6 2.6L12 5.4" />
    </svg>
    <svg class="kit-checkbox__glyph kit-checkbox__glyph--dash" viewBox="0 0 16 16" fill="none">
      <path d="M4.5 8h7" />
    </svg>
  </span>
  {#if label !== undefined || children}
    <span class="kit-checkbox__label">
      {#if label !== undefined}{label}{/if}
      {#if children}{@render children()}{/if}
    </span>
  {/if}
  {#if busy}<span aria-hidden="true">{busyLabel}</span>{/if}
</label>
