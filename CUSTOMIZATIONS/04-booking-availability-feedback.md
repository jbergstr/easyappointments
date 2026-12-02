# Issue: Improve booking availability loading and empty states

## Goal

Port the source booking page's separate no-hours message and disabled-date-picker feedback into the 1.6.1 availability flow, with reliable asynchronous completion rather than fixed delays.

## Target files

- `application/views/components/booking_time_step.php`
- `assets/js/pages/booking.js`
- `assets/js/http/booking_http_client.js`
- Existing booking styles in `assets/css/frontend.scss`

## Required behavior

1. When service/provider selection changes, refresh unavailable dates and available hours. Hide the available-hours area until that request sequence has produced the result for the current selection.
2. Provide a dedicated `#available-hours-message` element for the no-hours/empty state, separate from the element that contains selectable hours.
3. While the target is calculating unavailable dates for the visible month, visually indicate that work and disable date selection. Re-enable the picker after the entire calculation finishes, including any follow-up month/date requests.
4. If the selected date has no available hours, hide the hours list and show the no-hours message. When hours exist, show the hours list and hide the message. Do not leave both states visible or display a stale result for a previously selected service/provider/date.
5. Sequence availability work using the target HTTP client's promises/events. Do not use the source's fixed `setTimeout` delays as a substitute for request completion.
6. On request failure, restore the date picker and present the target's standard error feedback; do not leave controls disabled or silently treat a network failure as a month with no appointments.

## Acceptance criteria

- Test a month with available dates, a fully unavailable month, and a date with no hours; only the correct state is visible in each case.
- Change service/provider/date quickly while requests are in flight; only the latest selection is rendered.
- Simulate an availability request failure and verify the picker is re-enabled and a clear error is shown.
- Existing `date` preselection and manage/reschedule availability refresh continue to work.
