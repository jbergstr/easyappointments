# Issue: Use native date/time inputs in the appointment modal

## Goal

Replace the appointment modal's date/time picker presentation with native `datetime-local` inputs while preserving target calendar, timezone, validation, and save semantics.

## Target files

- `application/views/components/appointments_modal.php`
- `assets/js/components/appointments_modal.js`
- `assets/js/utils/ui.js` or a shared date/time utility
- `assets/js/utils/calendar_default_view.js` and `calendar_table_view.js` where they prefill modal values

## Required behavior

1. Render appointment start and end as `input type="datetime-local"` with the native value shape `YYYY-MM-DDTHH:mm`. Retain the target required validation and any appropriate minute step.
2. Convert between native local input values and the target's `YYYY-MM-DD HH:mm:ss` appointment payload explicitly. Treat the input as a local wall-clock value; do not parse it as UTC or accidentally apply the browser offset twice.
3. Update all modal initialization, existing-appointment edits, calendar drag/selection prefill, validation, and serialization paths. Both default and table calendar views must use the same conversion helper.
4. When a user changes an appointment start time, preserve the current start-to-end duration by moving the end by the same delta. For a new appointment, retain the target service-duration default; allow the user to edit the end afterward.
5. Keep the appointment's provider/customer timezone data and the target conflict checking, authorization, notification prompt, meeting link, notes, location payload, and rescheduling behavior intact. Hiding timezone/location controls is specified separately in issue 20.
6. Avoid replacing or bypassing the target calendar modal validation or confirmation flow.

## Acceptance criteria

- New, existing, and dragged/selected appointment dates populate both native fields accurately.
- Editing start preserves duration (including across midnight); manually changing end is retained and validated.
- Saved requests use the target SQL datetime format and correct wall-clock values for the provider.
- Invalid or nonexistent dates are rejected by the target validation, and scheduling conflicts/notification prompts still behave as in 1.6.1.
- Default and table calendar views create/edit appointments without a timezone shift or JavaScript date-parsing error.
