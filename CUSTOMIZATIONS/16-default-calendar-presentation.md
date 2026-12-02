# Issue: Port the default calendar presentation and refresh behavior

## Goal

Recreate the custom default-calendar event presentation, workweek view, and manual-only loading indicator using the 1.6.1 FullCalendar components and shared popover utility.

## Target files

- `assets/js/utils/calendar_default_view.js`
- `assets/js/utils/calendar_event_popover.js`
- `assets/js/pages/calendar.js` for shared refresh triggering where needed
- `application/language/finnish/translations_lang.php` only through issue 7
- `assets/css/backend.scss` and issue 18 for event-specific responsive styling

## Required behavior

1. Appointment event titles show `customer last name, first name` and the service duration in minutes. Preserve the intended two-line presentation where feasible, but render dynamic names as text nodes/escaped text rather than injecting an HTML `<br>` string into an unsafe title.
2. Add `fc-notes-event` to appointment events whose customer has non-empty customer notes; use the normal event class otherwise. Do not confuse appointment notes with customer notes.
3. In appointment popovers, display both appointment notes and customer notes. Use the source's exact hard-coded Finnish headings `Lisätietoja` for appointment notes and `As. tiedot` for customer notes; truncate each note after 100 characters and append `...`. Build labels/content safely as text. Use the same shared popover builder for default and table views.
4. Omit provider-timezone rows from appointment and working-plan-exception popovers as in the source customization. Do not remove timezone data from models, APIs, calendar calculations, or the edit modal payload.
5. Working-plan-exception calendar events show their applicable time range. On mobile (the 576px responsive breakpoint), prefix the event with the source key icon `🗝️`; retain the target multi-date exception representation.
6. Add a target-native custom FullCalendar view named `agendaWorkweek`: a seven-day (`duration: {days: 7}`) time-grid aligned to the week, with weekends excluded and button text `Arki`. Set the visible time range to 09:00–22:00. Make it the initial view below 468px; keep the normal target week/default views and controls available.
7. Show the calendar loading indicator for a manual refresh only. Automatic 60-second refreshes must not flash it. Keep the current auto-refresh cadence and ensure manual loading state is restored in a `finally`/completion path on both success and failure.
8. Preserve the target's built-in notification dialogs for appointment create/update/delete; do not add a per-event notification checkbox.

## Acceptance criteria

- Default-view appointment title, notes class, popovers, and exception range match the specified output and do not render unescaped customer data.
- Both default and table views use the same note-popover content and labels.
- `agendaWorkweek` displays five weekdays from 09:00 through 22:00; it is selected below 468px and can be manually selected at larger widths.
- Manual refresh shows a loader until completion; automatic refresh does not show it; request failure does not strand the loader.
- Target multi-date exceptions, notification prompts, and provider-timezone calendar calculations remain intact.
