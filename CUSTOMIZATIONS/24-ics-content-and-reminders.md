# Issue: Verify ICS timezone handling and port custom reminder/content settings

## Goal

Port the source-specific ICS summary, attendee, and reminder changes, and first establish whether the EA 1.4.3 appointment-time shift also exists in the 1.6.1 ICS exporter. Do not treat the old timezone-construction change as a confirmed 1.6.1 bug fix.

## Target files

- `application/libraries/Ics_file.php`
- Focused ICS serialization tests under `tests/Unit`

## Required behavior

1. The source customization comments out the provider timezone passed to the appointment start/end `DateTime` constructors and instead uses PHP's default timezone. However, the 1.6.1 `Ics_file` currently constructs those values in the provider timezone and calls `CalendarExport::setDateTimeFormat('utc')`. This source difference alone does not prove that the target exporter is wrong.
2. Add/run a focused serialization test with a saved appointment whose PHP default timezone differs from the provider timezone. Inspect the serialized `DTSTART`/`DTEND`, interpret them in the provider timezone, and compare them with the appointment's intended scheduled start/end; include a daylight-saving case. If the target output is correct, keep its provider-timezone construction and do not port the PHP-default-timezone override. If the test reproduces a shift, apply the smallest correction that makes the serialized event match the scheduled appointment and retain the failing case as a regression test. Do not assume the old `new DateTime(...)` code is the correct target fix without verifying its serialized result.
3. Keep this investigation separate from CalDAV import parsing. PR `alextselegidis/easyappointments#1626` addresses `Caldav_sync` parsing of incoming `DTSTART`/`DTEND`; it is not evidence of an ICS export defect.
4. Preserve target provider timezone metadata, UID selection, CalDAV UID support, and generated `SEQUENCE` behavior, whether or not a timezone correction is needed.
5. Before setting the event summary, remove only the source formatting tags: opening/closing `<b>` and `<i>` tags and self-closing `<br/>` tags (including the source's optional whitespace before `/`, case-insensitively). Preserve the service-name text and do not strip arbitrary user text or unrelated tags.
6. For the customer attendee, omit `PARTSTAT` and `RSVP` parameters. Keep the provider attendee's existing `ACCEPTED`/`FALSE` values, attendee identity, organizer, location, notes, meeting-link content, and target event metadata.
7. Remove the separate 15-minute email alarm. Keep one 60-minute email alarm and create its trigger using `new DateInterval('PT60M')`, matching the source implementation rather than the previous modified-start `DateTime` expression. Verify the serialized trigger in a fixture; do not assume that a positive `DateInterval` means “before” without checking the serializer. This reminder change is separate from the `DTSTART`/`DTEND` investigation.
8. Do not restore the EA 1.4.3 ICS file wholesale. Preserve target method signatures, typed values, provider/CalDAV identifiers, update sequence, and target serialization format.

## Acceptance criteria

- Service summary contains the source text without the specified formatting tags.
- Customer attendee omits `PARTSTAT`/`RSVP`; provider attendee retains target values.
- Exactly one alarm is serialized, using the `PT60M` interval behavior, and no separate 15-minute alarm remains.
- The target's `DTSTART`/`DTEND` behavior is verified with differing PHP-default/provider timezones and a daylight-saving case. No timezone code change is made if the current output is correct.
- If a shift is reproduced, a minimal correction makes the serialized event match the intended appointment time and a regression test proves it; target UID/sequence and provider calendar timezone properties remain present.
- The exact serialized alarm trigger is asserted independently from the event start/end values.
