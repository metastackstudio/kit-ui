# JobEntry

`JobEntry` presents a persistent job or upload with a text state, optional detail, one `Progress`, and an optional named action. The component owns no operation state and has no live region or spinner. Mount it in an app-level job surface that remains available after the initiating dialog closes and after navigation; keep the underlying queue in app-owned state or durable storage, not in the dialog.

```svelte
<JobEntry
  name="Report upload"
  state="running"
  detail="The upload continues when this panel closes."
  progress={{
    label: "Report upload progress",
    value: bytes,
    max: total,
    valueText: `${bytes} of ${total} bytes`,
  }}
  action={{ label: "Stop upload", run: requestStop }}
/>
```

States are `queued`, `running`, `succeeded`, `failed`, `cancelled`, `needs-attention`, and `uncertain`. Override `stateLabel` to localize them. Use detail to identify what happened and what remains. Cancel a queued item before it starts; stop an in-flight operation separately, and confirm before losing progress or irreversible work. A cancellation or disconnect can have an uncertain outcome: say the server may have accepted it, offer a status check, and retry only when safe from duplication. Never call an uncertain outcome success or failure.

Reset progress and stale errors at the start of each attempt and ignore stale updates using an attempt identifier. Keep selection and drafts for failed items. For bulk operations show one aggregate summary naming failures, keep item states readable, and retry only failed or unprocessed items. Announce the aggregate once through a [LiveOutcomeHost](live-outcome-host.md) mounted in the shell, not once per item or from a dialog that will unmount. The host is not a job history: keep results in the persistent queue as well. `Progress` must be the only progress indicator. If content updates automatically for long periods, provide a separate pause, hide, or update-frequency control where needed.

See [Progress](progress.md) for value semantics and [action UX timing](../action-ux-timing.md) for pending feedback.

See [action feedback](../action-feedback.md) for composing these primitives.
