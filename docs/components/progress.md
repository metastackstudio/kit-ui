# Progress

Use `Progress` in a persistent job or upload entry to show ongoing work. Give it a meaningful `label`; the label is visible by default and always names the progress bar. Set `showLabel={false}` when the surrounding entry already shows the name.

```svelte
<Progress
  label="Import projects"
  value={completed}
  max={5}
  valueText={`${completed} of 5 projects`}
  showValue
  status="Running"
/>
<Progress label="Preparing upload" status="Running" />
```

`value` omitted means indeterminate; no current value is exposed. `min` and `max` default to 0 and 100. Values are clamped to the range. `valueText`, when supplied, is both the accessible value and the visible value when `showValue` is enabled; otherwise the component uses a percentage. Update the value and value text from the same state. `status` is optional plain text, not a live announcement.

Reset progress and stale errors at the start of every attempt, and ignore updates from older attempts. Keep a job or upload entry and its final state available after navigation. Use text for states such as queued, running, succeeded, or failed; do not rely on color. The progress bar is the indicator: do not add a second spinner or duplicate live announcement. Announce important outcomes once in a persistent result surface.

The indeterminate indicator becomes static with reduced motion. The component owns no timers or job state.

For job and upload state, cancellation, persistence, and bulk composition, see [JobEntry](job-entry.md).

See [action feedback](../action-feedback.md) for composing these primitives.
