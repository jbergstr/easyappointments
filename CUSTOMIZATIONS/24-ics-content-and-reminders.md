# Issue: Port the custom appointment ICS content and reminder settings

## Goal

Apply the source-specific appointment ICS summary, attendee, alarm, and timezone behavior to the 1.6.1 `Ics_file` implementation without replacing its newer UID/sequence and CalDAV support.

## Target files

- `application/libraries/Ics_file.php`
- Focused ICS serialization tests under `tests/Unit`

## Required behavior

1. Interpret appointment `start_datetime` and `end_datetime` by constructing `DateTime` values without an explicit provider timezone, thereby using PHP's default timezone as in the source customization. Keep the target calendar's provider timezone setting, UID selection, CalDAV UID support, and generated `SEQUENCE` behavior unchanged. Add a test with server and provider timezones that differ and assert the resulting serialized ICS semantics; do not silently revert this requested behavior to provider-timezone construction.
2. Before setting the event summary, remove only the source formatting tags: opening/closing `<b>` and `<i>` tags and self-closing `<br/>` tags (including the source's optional whitespace before `/`, case-insensitively). Preserve the service-name text and do not strip arbitrary user text or unrelated tags.
3. For the customer attendee, omit `PARTSTAT` and `RSVP` parameters. Keep the provider attendee's existing `ACCEPTED`/`FALSE` values, attendee identity, organizer, location, notes, meeting-link content, and target event metadata.
4. Remove the separate 15-minute email alarm. Keep one 60-minute email alarm and create its trigger using `new DateInterval('PT60M')`, matching the source implementation rather than the previous modified-start `DateTime` expression.
5. Verify the library's serialized trigger value in a fixture. The test must capture the exact resulting `TRIGGER` property; do not assume that a positive `DateInterval` means “before” without checking the serializer.
6. Do not restore the EA 1.4.3 ICS file wholesale. Preserve target method signatures, typed values, provider/CalDAV identifiers, update sequence, and target serialization format.

## Acceptance criteria

- Service summary contains the source text without the specified formatting tags.
- Customer attendee omits `PARTSTAT`/`RSVP`; provider attendee retains target values.
- Exactly one alarm is serialized, using the `PT60M` interval behavior, and no separate 15-minute alarm remains.
- Appointment start/end are interpreted using PHP default timezone while target UID/sequence and provider calendar timezone properties remain present.
- Tests cover different server/provider timezones and the exact serialized ICS output.
