# Issue: Port custom email date/time presentation

## Goal

Use the source email date/time presentation in the target `Email_messages` service while retaining 1.6.1's notification delivery and notes behavior.

## Target files

- `application/libraries/Email_messages.php`
- `application/views/emails/appointment_saved_email.php`
- `application/views/emails/appointment_deleted_email.php`
- Shared date helper from issue 6 where applicable

## Required behavior

1. Format DMY appointment dates with dot separators and format appointment start/end using PHP's default timezone, not a recipient-timezone conversion. Do not pass a recipient timezone solely to render the date/time in these two email templates.
2. Remove the timezone row/details from the saved-appointment and deleted-appointment email templates. Keep the appointment notes row in the saved email; 1.6.1 already includes notes (#1881), so do not duplicate or remove it.
3. Preserve the target's escaping, HTML purification, meeting-link/location content, localized labels, email layout, and recipient-specific message flow.
4. Do not attach empty ICS content; issue 23 specifies customer-only attachment routing.
5. Preserve the target's per-recipient delivery/error handling. Do not restore the old `Send() === false`/`RuntimeException` implementation from the removed `engine/Notifications/Email.php` path.

## Acceptance criteria

- Saved and deleted email dates use DMY dots where configured, and the displayed start/end use PHP default-timezone interpretation.
- No timezone row is shown; the saved email still displays appointment notes exactly once.
- Customer/provider/admin/secretary templates remain escaped and localized, with current meeting-link/location content intact.
- Failed delivery remains isolated per recipient under target behavior, and empty ICS values produce no attachment.
