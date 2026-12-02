# Issue: Highlight calendar appointments for customers with notes

## Goal

Add the source base-calendar styling for `fc-notes-event`, complementing the event-class assignment in issue 16 and responsive rules in issue 18.

## Target files

- `assets/css/backend.scss`
- Generated backend CSS output

## Required behavior

- Style `#calendar .fc-notes-event` with a `1px solid #4790CA` border and the source pale-green background `#dfa`.
- Keep the text readable and ensure the rule works in both default and table calendar views. Issue 18 may override background/text colors at its responsive breakpoints but must retain a visible distinction for note events.
- Do not display customer-note contents in the event itself; note content remains in the popover specified by issue 16.
- Rebuild and commit generated CSS using the target pipeline.

## Acceptance criteria

- Appointments for customers with notes receive the class and visible border/background; appointments without customer notes do not.
- The distinction remains visible at mobile and desktop widths and does not hide event text or controls.
- Customer notes are not exposed in the event title or list cell.
