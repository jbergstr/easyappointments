# Issue: Port the custom calendar toolbar sizing and service ordering

## Goal

Apply the source calendar page's compact filter/action controls and duration-sorted service filter to the current 1.6.1 calendar page.

## Target files

- `application/views/pages/calendar.php`
- `application/views/components/appointments_modal.php` only if its options are generated from the same service list
- Current calendar-page styles if inline sizing is replaced by a class

## Required behavior

1. Constrain the provider/service filter (`#select-filter-item`) to `max-width: 200px` while retaining its normal responsive column/container behavior.
2. Set the calendar action button groups and reload/view-toggle buttons to auto width so they do not stretch across the toolbar.
3. Sort service options in the calendar filter by ascending numeric duration before rendering. Preserve category grouping, the uncategorized group, service IDs, and labels. Do not use a boolean comparator that returns only `true`/`false`; use a valid numeric comparison and deterministic tie handling.
4. Set the appointment-notes textarea to a 92px height as in the source layout, preferably through a target style class rather than a new inline style.
5. Do not add the old per-appointment notification checkbox: 1.6.1 already asks whether to notify users using its native create/update/delete prompts.
6. Hide the appointment location and timezone controls through issue 20; do not remove their underlying values or payloads.

## Acceptance criteria

- The service filter is no wider than 200px, action buttons use content width, and toolbar controls remain usable at narrow viewport widths.
- Service options are ordered shortest-to-longest while category/uncategorized grouping and selection still work.
- Notes remain editable in the 92px field.
- No duplicate notification prompt or loss of location/timezone data is introduced.
