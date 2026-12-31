# Actions

This guide explains the [Action UX standard](action-UX-standardized.md),
the policy for every Kenn app.

1. Show progress in one place. Use the button for a short request, the
   row if its menu closes, and the queue as soon as it accepts a job.
2. A busy button keeps its size, position, focus and accessible name. Its
   label and icons hide in place under a centered spinner, except under
   reduced motion where they stay visible, and pressing it again does
   nothing.
3. Pressing Save locks the entire form. Independent forms stay usable.
   If the save fails, unlock the form and keep what the user entered.
4. Refresh keeps the current content visible. Changing what you're
   looking at loads new results.
5. Show each result once. If success could look like nothing happened,
   confirm it.
6. If you can't tell whether an action succeeded, say so.

A dialog stays open while it saves. If it starts an import, it closes as
soon as the server accepts the job. Tell the user where to follow it.

Some actions show the result straight away. When someone stars a project,
the star fills in. There's no need for a spinner.

## Which helper to use

| Part               | Use                                                                                                      |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| Save button        | [`Button`](components/button.md) with `busy` and `busyLabel="Save, saving…"`                             |
| Icon alone         | `Button` with the icon, `ariaLabel="Refresh"`, `busy` and `busyLabel="Refresh, refreshing…"`             |
| Rename in place    | [`InlineRename`](components/inline-rename.md)                                                            |
| Settings page      | [Save the form in place](#saving-a-form). There's no need to open a dialog.                              |
| Form over a page   | [`Modal`](components/modal.md) or [`DetailDrawer`](components/detail-drawer.md) with a guarded `onclose` |
| Short confirmation | [`ConfirmDialog`](components/confirm-dialog.md) with `busy`, `busyLabel` and `error`                     |
| Manual refresh     | A busy `Button` until [`RefreshControl`](components/refresh-control.md) can keep focus                   |
| First load         | [`Spinner`](components/spinner.md) while waiting                                                         |
| No results         | [`EmptyState`](components/empty-state.md)                                                                |
| First load failed  | [`LoadError`](components/load-error.md) with Retry                                                       |
| More rows          | [`ListEnd` and `MoreRows`](components/list-end.md)                                                       |
| Upload             | A queue entry with a named `<progress>` element                                                          |

`ConfirmDialog` blocks dismissal while busy. Use it only for a short,
bounded request. For a job, [wait only for acceptance](#saving-in-a-dialog).
Some helpers still need [work in kit-ui](#what-kit-ui-still-needs).

## Saving a name

Someone types **North** and presses Enter. Take a copy of the name and
make the field read-only while you save it. The field keeps focus and the
user can still select and copy the text.

If the name is taken, leave **North** in the field and let them edit it.
Show the problem beside the field and suggest a correction when you can.

> A project named North already exists. Choose another name.

Set `aria-invalid="true"` and connect the field to the message with
`aria-describedby`. Keep the error until it's corrected or replaced.
Clear it on retry. If the server is down, leave the name valid. Say what
failed and what to do next.

> Couldn't save the project name. Try again in a minute.

For a short rename, Enter saves and [Escape](escape.md) restores the old
name. Only save on blur if the app does so consistently. While saving,
keep the editor in place and ignore both keys.
If the row moves, follow its ID. If it disappears, keep the draft or show
the result somewhere that stays open.

## Saving a form

If one Save button covers the whole settings page, lock every field while
it saves. If each row has its own Save button, saving one row leaves the
others alone.

Take a copy of all the values before sending them. Use `readonly` for text.
For a checkbox, radio or select, set `aria-disabled="true"` and block
changes in the handler. A disabled `<fieldset>` can drop focus and leave
values out of the submission. `aria-busy` doesn't prevent edits.

Clear passwords and tokens on success. If security requires clearing one
as soon as you submit, tell the user to enter it again on failure. Keep it
if the request never ran. Never put a secret in [Drafts](utilities.md#drafts).

Autosave, inline editors, search, filters, chat and optimistic updates can
accept newer input if you keep track of what each request sent. Let people
keep typing without moving focus or losing a later edit.

## Pressing Save twice

If a save is running, return immediately from the handler. Clicks, Enter,
Space, shortcuts and direct calls all go through the same check. Ignore
held-key repeats.
When Enter confirms a character, it must never save or send. Use
[`isComposingKey`](utilities.md#input-method-composition) in key handlers.

Keep the button mounted and focusable with `aria-disabled="true"`. Native
`disabled` is for an unavailable action. Keep the visible label in the
accessible name. “Save, saving…” still contains “Save”. “Saving…” loses it.

If clicking a row opens it, a second press on Save must never open the row.
For busy or disabled controls, consume pointer and keyboard activation with
`preventDefault()` and `stopPropagation()`. Row, card and link handlers
should ignore interactive targets and events already handled.
`pointer-events: none` can send the click straight through to the row.

Never nest interactive controls inside buttons or links. Avoid making an
entire row or card clickable when it contains other controls.

While busy, hide the label and icons in place under a centered spinner
instead of dimming them; the button keeps its size and colors. When
reduced motion is requested, omit the spinner overlay and keep the
original label and icons visible; the busy name and `aria-disabled`
still convey the state. Keep the spinner at 3:1 contrast against the
button, and any other visible text at 4.5:1 for normal text and 3:1 for
large text, icons, state indicators and focus marks. Use words or a
distinct shape as well as color. Make controls reachable by keyboard.
Make every pointer target at least 24 × 24 CSS pixels unless a
[WCAG 2.5.8 exception](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) applies.

### When to show the spinner

Wait 150 ms. If the save finishes sooner, skip the spinner. Once it
appears, keep it visible for a minimum time to avoid a flash. If the view
closes or the user leaves, let it disappear immediately.

Only the indicator waits. Block repeats immediately. Show and announce
errors, update content, clear `aria-busy` and announce completion as soon
as the result arrives. Respect `prefers-reduced-motion`: omit busy button
spinner overlays and keep the original label and icons visible, and render
a standalone `Spinner` as a static complete ring.

Kenn recommends these timings until the shared helper ships. Once it
does, use its delay and minimum display time.

## Saving in a dialog

Give the dialog a name and put focus inside it when it opens. Use
`role="dialog"` for ordinary work. Reserve `alertdialog` for a message
important enough to interrupt and require an answer. Set `aria-modal="true"`
only when the background is inert and visibly obscured.

Show progress on the primary button. If the save fails, leave the dialog
open. Show the error there and announce it once.

Give Cancel and Escape the same behavior. Check every way out, including
`onclose`, the × button and the backdrop. Set `closable` and
`closeOnOverlayClick` accordingly.

- Keep a way to close the dialog with the keyboard. If the user can
  close it during a request, say where the result will appear. Abort
  the request if possible or ignore its late reply in the closed dialog.
- A short save that can't be cancelled can block dismissal only while it
  shows progress and has a defined timeout. On timeout, restore the exit
  and explain what failed or what remains unknown.
- For longer work, close once the server accepts the job. Show “Import
  queued. Follow it in Jobs.” Leave navigation to the user.

Return focus to the control that opened the dialog, or to the next useful
control if it's gone.

## When the control disappears

Choose **Archive** from a row's menu and the menu closes. Show progress
on the row and return focus to the menu button. If the row disappears
while the button still has focus, move focus to a nearby row. Apply the
same rule to the command palette. Leave focus alone if the user has
already moved on.

Whether someone moves a card by dragging it or using a shortcut, show
progress on the card. Offer a button or menu item that works with a
pointer and a keyboard.

In chat, show “Queued”, “Sending…” or “Couldn't send” beside each message.
Leave the composer ready for the next one, even while a reply streams in.

## Refreshing and loading

You're halfway down a list with three rows selected. Pressing Refresh
should leave you in the same place with the same selection, even if it fails.

| What happened                            | What to do                                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| First visit                              | Show a loading state. Retry after a load error goes back to loading.                                          |
| Refresh                                  | Keep the list mounted and focus on the button. Confirm completion once, even if it's “Refreshed, no changes.” |
| Automatic update                         | Keep focus, scroll and selection. Skip the spinner and the announcement.                                      |
| New search, filter, sort, route or scope | Load the new results. Hide old results or mark them out of date and prevent actions on them.                  |
| Load more                                | Append rows without moving focus or scrolling. Offer Retry at the end if it fails.                            |

If Refresh fails, keep the usable list and offer Retry beside it. If a
search for **North** fails, show the error and Retry for **North**. Don't
leave **South** looking like the answer. Ignore replies for older searches
and refreshes.

Keep focus in the search field. Announce a result count when it appears
without a focus change. If loading a new set clears selection, document
that choice and tell the user when it happens.

After a deletion, remove the stale row or mark it out of date and block
actions on it. Reload quietly. If the reload fails, show a warning without
announcing the deletion again.

### Live views

Treat polling, server events and returning to a tab as automatic updates.
Combine bursts. If several updates fail in a row, warn once and say how
old the data is when it matters.

When nonessential content updates automatically alongside other work,
let people pause, stop or hide the updates, or choose how often they run
(WCAG 2.2.2). Someone reading an upload log should be able to pause the
log and leave the upload running.

Use `aria-live="off"` for continuous output, even on a `role="log"`.
Announce a finished reply or summary once.

## What to announce

Copying a link leaves the page looking exactly as it did. Say “Link copied.”
If the star fills in and the button reports that it's pressed, the user
already has the answer. Confirm success when the result looks unchanged
or appears elsewhere.

Mount two empty regions in the app shell before the first message on every
page. Update their text in place.

| Region          | When to use it                                                 |
| --------------- | -------------------------------------------------------------- |
| `role="status"` | Polite announcements for progress, results and ordinary errors |
| `role="alert"`  | An urgent error that needs to interrupt                        |

Announce each message once. If an inline error announces itself,
skip the app announcement. If the app announces it, keep the visible error
beside the field as plain associated text. Hide a button's decorative
spinner from screen readers with `aria-hidden="true"`. Never nest live
regions. To repeat an identical message, clear the old text before setting
it again in a later update.

On manual refresh, set `aria-busy="true"` on the content being replaced.
Keep it off the button, form and live regions. Keep announcements outside
the busy content and clear `aria-busy` before announcing completion.

Messages never take focus or cover the focused control. Leave alerts
visible. Only dismiss an important message automatically if the same
information stays available in the app or job history after navigation.
If an inactivity timeout could lose work or interrupt an upload, warn
the user beforehand and offer more time where possible.

## Background jobs and uploads

Release the Import button as soon as the job is queued. Keep one entry in
Jobs for progress and the final result, even after the user leaves the
page. Say whether leaving stops the work or lets it continue.

Show the state in text. Use “Queued”, “Running”, “Succeeded”, “Failed”,
“Cancelled”, “Needs attention” or “Outcome uncertain”.

Use one named progress bar. It already shows that work is happening.
Don't add a spinner or announce the same progress twice.

Prefer `<progress>`. Update the visible and accessible values together.
If the total is unknown, omit `value` or, on a custom progress bar,
`aria-valuenow`. Use `aria-valuetext` for something more useful than a
percentage, such as “3 of 5 projects”.

The original button can become **Stop upload** in the same place with
focus intact. Ask first if stopping would lose work or be hard to undo.
Distinguish removing a queued upload from stopping one halfway through.
Say what was kept and what remains.

### When you lose the connection

A timeout, disconnect or cancellation can leave you unsure whether the
server accepted the work. Stop the spinner. Keep the last known state
and explain what the user can safely do next.

> The import may have started. Check Jobs before starting it again.

Check with the server. Offer Retry only when it can't duplicate the work.

### Changing several items at once

Show which projects are selected and ask “Delete 5 projects?” Label the
button **Delete projects**. You can skip confirmation if you offer Undo.

Show progress once for the batch. Put a text status on each affected row
and associate it with the row so a screen reader can read it later.
Announce one summary. Only interrupt if necessary, once for the whole batch.

> Deleted 3 of 5 projects. Acme and Beta couldn't be deleted.

Keep a record of successes. Keep failed and unprocessed items selected
with their drafts. Retry just those items. Mark cancelled or unconfirmed
items separately. Keep focus and selection steady as results come in.

## Optimistic updates

Someone stars a project and then changes their mind. Update the star and
`aria-pressed` together on each press. If the first reply arrives last,
the star must stay off.

Queue changes in order for each project or combine rapid presses into
the latest choice. Other projects stay usable. Undo a failed change only
if no newer edit or server update has replaced it. Otherwise check the
server's current value and preserve newer edits.

On failure, show one error beside the project and announce it once.
Say whether you undid the change, kept it or couldn't confirm it. If the
versions conflict, offer review, reload or a safe retry. Keep focus,
scroll, selection and drafts.

## When the answer comes back late

Keep busy, progress and errors together under a key made from the scope,
action and target, such as `projects:save:42`. One settings document can
save as a unit. Other panels stay usable.

1. At the start of each attempt, clear its old error, reset progress and
   issue a new token for that key.
2. Apply a reply or error and clear busy only if the token still matches.
   Even a late `finally` can turn off a newer request's spinner.
3. When the view goes away, stop its timers and listeners, abort requests
   it owns where possible and ignore late replies. A queued job belongs
   to the queue by then.

## Terminal apps

Use plain text in the current view's status line or the active dialog.
Keep the layout steady. One spinner is enough. Use static text when
animation is off or unavailable. Terminal apps follow the same behavior
without ARIA attributes.

Enter and Ctrl/Cmd+S save once. Ignore repeats from held keys, input
methods and paste. Show which keys can still cancel.

Escape goes back, clears or cancels. It never quits. Keep drafts. If you
can't, ask **Keep editing** or **Discard** before losing text. Search and
filter text aren't drafts.

During a save, choose one response to Escape for each kind of action.

- Cancel and say what finished, what stopped and what still needs checking.
- Show progress until a short save finishes or times out.
- Say “Save in progress. Wait for it to finish.”

If the result is uncertain, check before retrying. Name the item and
problem in text and suggest a fix when you know one. Keep the message
until corrected or replaced. Give one summary for a batch and keep failed
items selected. Keep important results in the log after leaving the view.

Combine bursts of updates. Let people freeze a live view or change its
update rate. Preserve cursor, selection and scroll on updates and failures.

## What kit-ui still needs

Before enforcing each rule across apps, make sure the shared controls
can follow it.

- **Buttons.** Fix `Button`'s dimming, remove `aria-busy`, hide its spinner
  from screen readers and stop busy clicks reaching the row. Add `busy`
  and `busyLabel` to `IconButton`.
- **Refresh.** `RefreshControl` still disables the button. Keep focus,
  distinguish manual and automatic updates by `RefreshReason` and support
  one completion announcement.
- **Forms and dialogs.** Document or supply guards for choice controls
  and every way out of `Modal` and `DetailDrawer`. `ConfirmDialog` blocks
  dismissal while busy. Document its short-request limit or add a way out.
- **Requests.** Share the timing, tokens, cleanup and rules for ignoring
  duplicate saves and combining or replacing refreshes. Until then, keep
  guards in handlers and handle optimistic changes in the app.
- **Results.** Provide the two persistent announcement regions on every
  page and shared controls for jobs, uploads and progress.

## How to check an action

1. Use fake timers. Press twice before the spinner appears. Check one
   request, stable focus, a readable label in the accessible name and
   no action on the enclosing row. Try the keyboard and pointer.
2. Save two rows. Fail one and retry it. Check that only that row shows
   the error and the other row finishes independently. Start a new search
   while the old one is running. An old reply can't clear newer progress.
   Close the view mid-request and check cleanup.
3. Exercise busy, success, failure, cancellation, uncertainty, stale data,
   empty results and loading more in the demo. Check contrast and reduced
   motion. Try each view with a real screen reader. Listen for one outcome.
4. For each action, check where progress and results appear. Follow focus,
   selection and drafts through failure, retry and navigation. Find the
   result again after leaving the page.
5. Keep terminal snapshots for busy, save, cancel, uncertain results,
   unsaved text and batch results. Update them with wording or layout changes.

Add checker rules and tests for patterns the checker can recognize, such
as label swaps, disabled-only progress and nested live regions. Record
manual checks in [Checking](checking.md).

## Standards basis

WCAG 2.2 A/AA criteria are the baseline; selected AAA criteria are adopted as
policy where feasible and are not claimed as AA conformance. APG and COGA are
informative W3C WAI guidance, not conformance requirements.

- **Status, live regions and progress:** WCAG 2.2 SC [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
  (AA), including F103 (not programmatically determinable) and the failure for
  misusing `role="alert"`/`aria-live="assertive"` on unimportant content;
  WAI-ARIA 1.2 [`status`](https://www.w3.org/TR/wai-aria-1.2/#status),
  [`alert`](https://www.w3.org/TR/wai-aria-1.2/#alert),
  [`log`](https://www.w3.org/TR/wai-aria-1.2/#log),
  [`progressbar`](https://www.w3.org/TR/wai-aria-1.2/#progressbar),
  [`aria-busy`](https://www.w3.org/TR/wai-aria-1.2/#aria-busy),
  [`aria-live`](https://www.w3.org/TR/wai-aria-1.2/#aria-live),
  [`aria-atomic`](https://www.w3.org/TR/wai-aria-1.2/#aria-atomic),
  [`aria-valuenow`](https://www.w3.org/TR/wai-aria-1.2/#aria-valuenow),
  [`aria-valuetext`](https://www.w3.org/TR/wai-aria-1.2/#aria-valuetext);
  WAI-ARIA APG [Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) and
  [range-related properties](https://www.w3.org/WAI/ARIA/apg/practices/range-related-properties/).
- **Keyboard, focus, dialogs and actions without persistent triggers:** WCAG
  2.2 SC [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)
  (A), [2.1.2 No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html)
  (A), [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)
  (A), [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)
  (AA), [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
  (AA), [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
  (AA), [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
  (AA); WAI-ARIA APG
  [Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and
  [Alert and Message Dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/);
  WAI-ARIA 1.2 [`dialog`](https://www.w3.org/TR/wai-aria-1.2/#dialog),
  [`alertdialog`](https://www.w3.org/TR/wai-aria-1.2/#alertdialog),
  [`aria-modal`](https://www.w3.org/TR/wai-aria-1.2/#aria-modal),
  [`aria-disabled`](https://www.w3.org/TR/wai-aria-1.2/#aria-disabled);
  UI Events `KeyboardEvent.repeat`/`isComposing`.
- **Forms, values, errors and input recovery:** WCAG 2.2 SC
  [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)
  (A), [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)
  (A), [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html)
  (A), [3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)
  (AA), [3.3.4 Error Prevention (Legal, Financial, Data)](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)
  (AA), [3.3.7 Redundant Entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)
  (A), [3.2.2 On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html)
  (A), [3.2.5 Change on Request](https://www.w3.org/WAI/WCAG22/Understanding/change-on-request.html)
  (AAA, adopted as policy), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)
  (A); WAI-ARIA 1.2 `aria-describedby`, `aria-invalid`, `aria-errormessage`;
  WHATWG HTML `readonly`, `disabled`, `fieldset[disabled]`, `<progress>`,
  `inert` and interactive-content rules.
- **Timing, motion, interruptions and auto-updating content:** WCAG 2.2 SC
  [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)
  (A), [2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
  (A), [2.2.4 Interruptions](https://www.w3.org/WAI/WCAG22/Understanding/interruptions.html)
  (AAA, adopted as policy), [2.2.6 Timeouts](https://www.w3.org/WAI/WCAG22/Understanding/timeouts.html)
  (AAA, adopted as policy), [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
  (AAA, adopted as policy); W3C Media Queries Level 5
  `prefers-reduced-motion`.
- **Names, state and contrast:** WCAG 2.2 SC
  [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)
  (A), [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
  (A), [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
  (AA), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
  (AA), [1.4.13 Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
  (AA where tooltips/hover content is used).
- **Informative W3C guidance:** WAI-ARIA APG
  [Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/),
  [Alert and Message Dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/),
  [Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/),
  [Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/);
  W3C WAI Note
  [Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/)
  (feedback, data retention/no timeouts, undo, user control over changing
  content).
- **Non-W3C references:** [WHATWG HTML Living Standard](https://html.spec.whatwg.org/)
  (host semantics); [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119)/[8174](https://www.rfc-editor.org/rfc/rfc8174)
  (requirement keywords); [W3C Media Queries Level 5](https://www.w3.org/TR/mediaqueries-5/)
  and [W3C UI Events](https://www.w3.org/TR/uievents/) are cited as
  drafts/working specifications for `prefers-reduced-motion` and
  `KeyboardEvent.repeat`/`isComposing`.
