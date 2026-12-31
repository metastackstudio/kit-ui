# Action busy timing research

**Recommendation: delay 150 ms; minimum visible dwell 300 ms.** These are
Kenn defaults for a decorative, local action indicator, not measured universal
thresholds. The shared pending helper in `kenn-ux#7ats` should centralize both.
This is a design judgment to test with users, not a claim that the sources
prescribe these numbers.

## Evidence and tradeoffs

- [Nielsen Norman Group](https://www.nngroup.com/articles/response-times-3-important-limits/)
  describes 100 ms as roughly instantaneous, one second as the limit for
  uninterrupted thought, and warns about rapidly flashing changes. These are
  broad response-time heuristics, not a spinner dwell experiment.
- GitHub [Primer loading guidance](https://primer.style/product/ui-patterns/loading/)
  recommends no loading state below one second, an indeterminate state for
  1–3 seconds, and determinate progress where possible for longer work. Our
  150 ms reveal deliberately favors early feedback for a guarded action, at
  the cost of more indicators for medium requests; it is not Primer's policy.
- [Material 3](https://m3.material.io/components/progress-indicators/overview/)
  calls for consistent configuration across instances of a process; it does
  not specify these timing constants in its overview. [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/progress-indicators)
  favors consistent placement and determinate progress when possible, and
  describes indicators as transient; its guidance does not establish these
  constants. A residual decorative mark after completion is a deliberate tradeoff
  with that guidance, and must not imply the operation still runs.
- [Stripe](https://stripe.com/gb/resources/more/mobile-checkout-ui) recommends
  feedback on checkout actions but gives no delay or dwell value there. We
  found no authoritative public Linear timing constant; do not infer one from
  an observed animation. [Primer's spinner accessibility guidance](https://primer.style/product/components/spinner/accessibility/)
  says its visual spinner alone does not announce loading.
- [WAI-ARIA `aria-busy`](https://www.w3.org/TR/wai-aria-1.2/#aria-busy)
  allows assistive technology to defer updates within a busy region; the
  [W3C progress technique](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA25)
  demonstrates separate status messaging. Neither specifies spinner timing.

At 50 ms the result appears without a spinner. At 100–149 ms the result
still appears alone. At 150–300 ms the spinner may appear and remain until
at least 450 ms from start; a 300 ms request therefore leaves a 150 ms visual
tail. A 2 s request shows it from approximately 150 ms to 2 s. These are
predictions, not observed user-study results. Compared with 1 s, 150 ms gives
earlier reassurance but exposes more medium requests to a visual tail; 300 ms
dwell reduces blinking but can outlast a quick result. Check the balance with
real request distributions and user research before changing the defaults.

## Contract for the helper

- Start a single-flight guard and actual busy state immediately. Start a reveal
  timer at request start. If completion is processed before the timer, cancel
  it; at the exact boundary, whichever callback runs first wins. If still
  running when the timer executes, show the indicator and record its actual
  reveal time using a monotonic clock. Timer throttling must not count unseen
  time as dwell.
- On completion, update content, unlock controls, clear content `aria-busy`,
  show and announce the result or error immediately. If shown, retain only the
  decorative visual for the remaining time until `shownAt + 300 ms` (never
  extend it merely because the request was slow). It must not retain a busy
  accessible name, imply a running operation, obscure the result or block a
  retry. If that visual cannot coexist honestly with the result, remove it
  immediately: truth and actionable errors take precedence over dwell.
- Keep request ownership separate from indicator ownership. A new attempt on
  the same surface while a tail remains cancels the old hide timer and reuses
  the visible indicator without a gap; measure its dwell from the original
  reveal. Old completion and timer callbacks must never hide or change a
  newer attempt. Independent keys remain independent. Cancel timers and
  ignore late callbacks on removal, navigation or destruction; no dwell is
  owed to an absent surface. Cancellation and timeout publish their actual
  outcomes immediately as well.
- Use one shared default for button, dialog primary action and manual refresh;
  do not expose arbitrary per-instance timing knobs initially. First loads,
  automatic refreshes, optimistic actions and accepted background jobs have
  different feedback policies and need not use this helper. Add a named action
  class override only with evidence and a documented reason; avoid diverging
  values for equivalent controls.
- Reduced motion keeps the same delay and dwell but replaces rotation with a
  static indication. Preserve the button, its visible label, accessible name,
  size and keyboard focus. Guard pointer, keyboard and direct calls immediately.
  A decorative indicator is hidden from assistive technology; communicate a
  meaningful pending state via the control or one appropriate status channel,
  and deliver outcomes once through a persistent live region outside any busy
  content. Do not delay a result announcement for visual dwell. Test with real
  screen readers: a name change alone is not a reliable live announcement.

## Fake-timer acceptance cases for `kenn-ux#7ats`

Use a fake monotonic clock and flush promise/microtask work explicitly. Assert
request state and indicator state separately, including accessible state.

1. Start, repeat activation before 150 ms, resolve at 50 ms, advance past all
   timers: one request, immediate result and no spinner at any time.
2. At 149 ms assert hidden; resolve and process completion before the 150 ms
   timer and assert it never appears. Separately run the timer first at 150 ms,
   resolve then, and assert visible until 450 ms. This defines the tie by
   callback ordering rather than an assumed simultaneous clock event.
3. Reveal at 150 ms, complete at 300 ms: result, unlocked control, cleared
   `aria-busy` and one announcement at 300 ms; visual stays until 450 ms and
   never retains busy semantics or prevents retry. Test failure, cancellation
   and timeout too, including immediate removal if the tail conflicts.
4. Complete at 2,000 ms: hide immediately, with no extra dwell. Simulate a
   delayed reveal callback at 400 ms and completion at 410 ms: dwell runs from
   400 ms, not the nominal 150 ms.
5. Retry during a tail: no hide/show blink; stale completion and hide callbacks
   cannot clear the new request. Check independent keys and out-of-order
   replies. Unmount both before reveal and during dwell; advancing timers and
   settling requests must produce no updates or announcements on that surface.
6. With reduced motion, assert static visual and identical timing. Exercise
   pointer, Enter and Space, focus retention, accessible name and one live
   outcome. Fake timers cannot prove what assistive technology speaks; also
   manually test supported browser/screen-reader pairs.

## Proposed replacement in `docs/action-ux.md` (PR #3)

Replace the entire **When to show the spinner** subsection with:

> Wait 150 ms before showing the action indicator. If the request finishes
> first, skip it. Once shown, keep its decorative visual for at least 300 ms
> from when it actually appears. If keeping it would obscure or contradict a
> result, remove it immediately. Closing or leaving the view also removes it
> immediately. The shared pending helper owns these defaults.
>
> Block repeats as soon as the action starts. Update content, unlock controls,
> clear `aria-busy`, and show and announce the result or error as soon as it
> arrives. A lingering visual must not claim that work is still running or
> prevent retry. Keep focus and the visible label in place. Hide a decorative
> spinner from screen readers and use one appropriate status channel. With
> reduced motion, use a static indicator at the same timing.
>
> Use these defaults for buttons, dialog actions and manual refresh. Automatic
> updates, first loads, optimistic actions and background jobs follow their own
> feedback rules. Do not tune timings per control without a documented reason.
