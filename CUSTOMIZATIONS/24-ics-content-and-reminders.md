# Issue: Fix ICS appointment-time shifts and port custom reminder/content settings

## Goal

Port the source-specific ICS appointment-time correction, summary, attendee, and reminder changes to the 1.6.1 exporter. The ICS time correction is required: the related upstream PR changes CalDAV import parsing only and does not correct ICS export.

## Target files

- `application/libraries/Ics_file.php`
- Focused ICS serialization tests under `tests/Unit`

## Required behavior

1. In `Ics_file::get_stream`, construct appointment start/end `DateTime` values using PHP's default timezone, matching the source correction, instead of passing `$provider['timezone']` to those constructors. The target currently uses provider-timezone constructors and UTC serialization; this ICS exporter behavior is distinct from CalDAV import parsing.
2. Keep the calendar's provider timezone and the target's UTC date-time serialization. The resulting ICS must represent the scheduled appointment without the unintended time shift described for the 1.4.3 exporter. Add regression coverage for `DTSTART`/`DTEND` with different PHP-default and provider timezones, including a daylight-saving case; this test verifies the fix and is not a gate for deciding whether the issue belongs in the port.
3. Keep this correction separate from CalDAV import parsing. PR `alextselegidis/easyappointments#1626` changes `Caldav_sync` parsing of incoming `DTSTART`/`DTEND`; it does not change ICS export.
4. Preserve target UID selection, CalDAV UID support, generated `SEQUENCE`, provider timezone metadata, method signatures, and target serialization format.
5. Before setting the event summary, remove only the source formatting tags: opening/closing `<b>` and `<i>` tags and self-closing `<br/>` tags (including the source's optional whitespace before `/`, case-insensitively). Preserve the service-name text and do not strip arbitrary user text or unrelated tags.
6. For the customer attendee, omit `PARTSTAT` and `RSVP` parameters. Keep the provider attendee's existing `ACCEPTED`/`FALSE` values, attendee identity, organizer, location, notes, meeting-link content, and target event metadata.
7. Remove the separate 15-minute email alarm. Keep one 60-minute email alarm and create its trigger using `new DateInterval('PT60M')`, matching the source implementation rather than the previous modified-start `DateTime` expression. Verify the serialized trigger in a fixture; do not assume that a positive `DateInterval` means “before” without checking the serializer. This reminder change is separate from the `DTSTART`/`DTEND` correction.
8. Do not restore the EA 1.4.3 ICS file wholesale.

## Acceptance criteria

- Service summary contains the source text without the specified formatting tags.
- Customer attendee omits `PARTSTAT`/`RSVP`; provider attendee retains target values.
- Exactly one alarm is serialized, using the `PT60M` interval behavior, and no separate 15-minute alarm remains.
- Appointment start/end use PHP-default-timezone construction while the calendar retains provider timezone metadata; the resulting ICS represents the scheduled appointment without the unintended shift.
- Regression coverage asserts serialized `DTSTART`/`DTEND` for differing PHP-default/provider timezones and a daylight-saving case; the fix is not conditional on first reproducing the issue in 1.6.1.
- The exact serialized alarm trigger is asserted independently from the event start/end values.
