# Action feedback with kit-ui

This page maps the shipped primitives for asynchronous actions. For Escape and
close behavior see [Escape](escape.md). The broader cross-product action UX
guide is being published separately.

- **Actions:** [Button](components/button.md) and [IconButton](components/icon-button.md)
  accept `busy` and `busyLabel`. Keep the original visible label in the busy
  accessible name, for example `Save, saving…`. Migrate from disabled-only
  progress or swapped labels to `busy`; keep an immediate guard in the handler
  for shortcuts and programmatic calls. Busy controls retain focus and consume
  activation. Put `aria-busy` on updating content regions, not controls.
- **Forms and dialogs:** snapshot the submitted values and lock only that form.
  Text fields use `readonly`; [choice controls](components/checkbox.md),
  [SelectDropdown](components/select-dropdown.md), [ColorInput](components/color-input.md),
  [DatePicker](components/date-picker.md), and [DateRangePicker](components/date-range-picker.md)
  provide guarded `busy` states. Unlock on failure and retain the draft. See
  [Modal](components/modal.md), [DetailDrawer](components/detail-drawer.md), and
  [ConfirmDialog](components/confirm-dialog.md) for bounded busy dismissal.
- **Timing and ownership:** [createPendingActions](utilities.md#pending-actions)
  guards immediately by scope/action/target, delays its decorative indicator by
  150 ms, and keeps a revealed indicator for at least 300 ms. Results, errors,
  announcements and content updates must not wait for that decorative tail.
  Reduced motion makes a standalone [Spinner](components/spinner.md) static;
  busy buttons retain their label or icon in place of the spinner.
- **Refresh:** [RefreshControl](components/refresh-control.md) keeps existing
  content and focus, reports manual completion once, and keeps automatic
  refresh silent. Guard stale results and keep status outside busy content.
- **Outcomes:** mount [LiveOutcomeHost](components/live-outcome-host.md) before
  use, outside busy content. Choose one live owner per outcome; an inline error
  or [CopyButton](components/copy-button.md) may already own it. Use
  [FlashBanner](components/flash-banner.md) for transient acknowledgements,
  not as the only durable record of an important result.
- **Long work:** hand queued jobs to a persistent [JobEntry](components/job-entry.md)
  surface and release the initiating action. [Progress](components/progress.md)
  handles determinate and indeterminate values; reset each attempt and keep
  failures, cancellations and uncertain outcomes legible after navigation.

Optimistic mutation queuing and rollback are not a shipped shared helper. Apps
must reconcile stale responses and failures using their own mutation layer.
[Checker guidance](checking.md#action-busy-checks-and-limits) describes the
mechanical patterns kit-ui-check can detect and the cases it cannot verify.
