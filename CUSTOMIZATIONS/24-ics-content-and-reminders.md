# Issue: Fix ICS appointment-time shifts and port custom reminder/content settings

## Goal

Correct the unintended appointment-time shift in the EA 1.4.3 ICS output and port the other source-specific ICS changes to the 1.6.1 `Ics_file` implementation without replacing its newer UID/sequence and CalDAV support.

## Target files

- `application/libraries/Ics_file.php`
- Focused ICS serialization tests under `tests/Unit`

## Required behavior

1. Treat the 1.4.3 source diff as a correction to ICS time interpretation, not as a request to shift appointments into a different timezone. The old builder passes `$provider['timezone']` when constructing appointment start/end `DateTime` values; the customized builder comments that out and constructs them without an explicit timezone (PHP default), while retaining the provider timezone on the calendar. Port that correction at the target's serialization boundary so the exported event does not acquire an unintended offset.
2. Verify the fix using the serialized ICS, not only the in-memory `DateTime`: with a fixture whose PHP default timezone differs from the provider timezone, the ICS consumer must see the appointment at the same intended date and time as the scheduled appointment, with no unintended shift. Assert exact `DTSTART`/`DTEND` values and cover a daylight-saving boundary. Keep the target calendar's provider timezone setting, UID selection, CalDAV UID support, and generated `SEQUENCE` behavior unchanged.
3. Before setting the event summary, remove only the source formatting tags: opening/closing `<b>` and `<i>` tags and self-closing `<br/>` tags (including the source's optional whitespace before `/`, case-insensitively). Preserve the service-name text and do not strip arbitrary user text or unrelated tags.
4. For the customer attendee, omit `PARTSTAT` and `RSVP` parameters. Keep the provider attendee's existing `ACCEPTED`/`FALSE` values, attendee identity, organizer, location, notes, meeting-link content, and target event metadata.
5. Remove the separate 15-minute email alarm. Keep one 60-minute email alarm and create its trigger using `new DateInterval('PT60M')`, matching the source implementation rather than the previous modified-start `DateTime` expression. This reminder-trigger change is separate from the `DTSTART`/`DTEND` shift correction.
6. Verify the library's serialized trigger value in a fixture. The test must capture the exact resulting `TRIGGER` property; do not assume that a positive `DateInterval` means “before” without checking the serializer.
7. Do not restore the EA 1.4.3 ICS file wholesale. Preserve target method signatures, typed values, provider/CalDAV identifiers, update sequence, and target serialization format.

## Acceptance criteria

- Service summary contains the source text without the specified formatting tags.
- Customer attendee omits `PARTSTAT`/`RSVP`; provider attendee retains target values.
- Exactly one alarm is serialized, using the `PT60M` interval behavior, and no separate 15-minute alarm remains.
- Appointment start/end serialize without the 1.4.3 unintended time shift when PHP default and provider timezones differ; target UID/sequence and provider calendar timezone properties remain present.
- Tests cover different server/provider timezones and the exact serialized ICS output.
