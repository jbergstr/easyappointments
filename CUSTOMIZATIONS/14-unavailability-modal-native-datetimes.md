# Issue: Use native date/time inputs in the unavailability modal

## Goal

Replace unavailability modal date/time pickers with native `datetime-local` fields, adapted to the target unavailability component and save API.

## Target files

- `application/views/components/unavailabilities_modal.php`
- `assets/js/components/unavailabilities_modal.js`
- The shared date/time conversion helper from issue 13
- Calendar default/table selection handlers that prefill this modal

## Required behavior

1. Render unavailability start/end as native `datetime-local` inputs with `YYYY-MM-DDTHH:mm` values.
2. On a new unavailability, default the start to the current time rounded up to the next 15-minute boundary and default the end to one hour later.
3. When start changes, preserve the current start-to-end duration (one hour for a new unavailability unless the user has changed it). Do not reset the end to an unrelated fixed value after the initial default.
4. Convert native local values to the target `YYYY-MM-DD HH:mm:ss` request format without UTC-offset shifts. Update initial values, edits, drag/selection prefills, validation, and save serialization.
5. Preserve target provider selection, authorization, overlap confirmation, synchronization, notes, and error handling. Hide the timezone display through issue 20 without removing the stored/provider timezone.

## Acceptance criteria

- New unavailabilities start at the next quarter-hour and end one hour later.
- Changing the start keeps the prior duration, including when the end crosses midnight.
- Editing and saving existing unavailabilities round-trips the exact intended wall-clock values.
- Default and table calendar flows, overlap confirmation, deletion, and calendar synchronization continue to work.
