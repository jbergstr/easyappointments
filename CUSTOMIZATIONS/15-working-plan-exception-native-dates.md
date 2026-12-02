# Issue: Use native date/time controls for working-plan exceptions

## Goal

Port the native `date`/`time` input presentation to the 1.6.1 exception editor without regressing its multi-date exception schema or update-in-place behavior.

## Target files

- `application/views/components/working_plan_exceptions_modal.php`
- `assets/js/components/working_plan_exceptions_modal.js`
- Shared date/time helpers only if needed
- Calendar default/table exception rendering only where native values are read or written

## Required behavior

1. Use native `type="date"` controls for exception `startDate` and `endDate` (`YYYY-MM-DD`), and native `type="time"` controls for `startTime` and `endTime` (`HH:mm`).
2. Replace Flatpickr/date/time-picker initialization and get/set calls in this exception editor with explicit native input value handling.
3. Preserve the target's multi-date exception model, range semantics, `breaks` data, and serialization fields. Do not restore the EA 1.4.3 single-date object or replace the current multi-date records.
4. For full-day/non-working exceptions, preserve the target's empty/null time and break semantics. Validate end date/time relative to start using the target's existing validation and timezone rules.
5. Keep editing an existing exception as an update to that record, not an insert/duplicate (#1958). Keep delete and calendar refresh behavior unchanged.

## Acceptance criteria

- New and existing one-day and multi-day exceptions populate, validate, save, and reload all date/time/break fields correctly.
- A full-day exception remains representable without inventing time values.
- Saving an edited exception updates the existing entry; it does not create a duplicate.
- Calendar event rendering and availability reflect the saved exception across every included date.
