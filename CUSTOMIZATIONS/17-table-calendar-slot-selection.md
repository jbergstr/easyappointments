# Issue: Port table-calendar hours and duration-based service selection

## Goal

Adapt the custom table-calendar visible-hour range and drag-to-create service selection to the 1.6.1 table view.

## Target files

- `assets/js/utils/calendar_table_view.js`
- `assets/js/utils/calendar_default_view.js` only for shared provider/service selection helpers
- `assets/js/components/appointments_modal.js` for the shared native date/time prefill in issue 13
- The table calendar's target FullCalendar configuration

## Required behavior

1. Limit the visible table-calendar time grid to 09:00–22:00 using the target FullCalendar view options. Do not alter the actual provider working plan or booking availability.
2. When a user drags a time range to create an appointment, compute the requested duration in minutes, rounded to the nearest whole minute as in the source behavior.
3. From the selected provider's assigned services only, sort by ascending duration and choose the shortest service whose duration is at least the requested drag duration.
4. Cap the requested duration at the provider's longest assigned service. If the provider has no eligible service, use 240 minutes as the cap and leave service selection unchanged when no service can match.
5. Apply the selected service through the target service selector/change path. Avoid mutating or relying on in-place array sorting that changes the shared service list.
6. Use the native date/time prefill from issue 13 and the shared appointment/customer-note popover from issue 16. The target already renders the configured all-day label; retain that behavior (Finnish may intentionally be blank under issue 7).
7. Preserve provider filters, drag-selection validation, permissions, scheduling conflict checks, and 1.6.1 notify-users prompts.

## Acceptance criteria

- Dragged ranges shorter than/equal to a provider service select the shortest eligible service; ranges longer than all assigned services select the longest assigned service.
- Only services assigned to the selected provider are considered. No available service does not throw or select another provider's service.
- The visible grid begins at 09:00 and ends at 22:00 without changing saved working plans.
- Native modal prefill, all-day translation, shared popovers, permissions, and notification dialogs remain correct.
