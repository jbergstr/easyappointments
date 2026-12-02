# Issue: Use dot separators for DMY dates

## Goal

Match the source customization's DMY display format by using dots between day, month, and year, without changing stored date/time values or the other locale formats.

## Target files

- `assets/js/utils/date.js`
- Any generated/compiled JavaScript output required by the repository build
- Existing unit tests for date formatting, or a focused test if the utility has no coverage

## Required behavior

- When the configured date format is DMY, render dates as `DD.MM.YYYY` (and use the same dot-separated order in any date-only calendar/booking formatting path that delegates to this helper).
- Do not change MDY or YMD formats, time-format settings, SQL date/time values, timezone conversion, or date parsing.
- Do not port the source's unused weekday/translation-variable calculations; they do not affect the requested output.

## Acceptance criteria

- DMY examples format with dots (for example, 7 May 2026 as `07.05.2026`).
- MDY/YMD and military/regular time formatting remain unchanged.
- Booking, calendar, and message/date displays using the shared helper remain consistent; form submissions still use the existing machine-readable date/time format.
