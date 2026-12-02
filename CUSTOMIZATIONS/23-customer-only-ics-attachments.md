# Issue: Attach appointment ICS only to customer email

## Goal

Port the source attachment routing so only the customer notification receives the appointment ICS file and empty ICS values never become attachments.

## Target files

- `application/libraries/Notifications.php`
- `application/libraries/Email_messages.php`
- Appointment saved/deleted email templates only if target attachment metadata is rendered there

## Required behavior

1. Generate/use the target appointment ICS stream once for the saved-appointment notification flow and pass it only to the customer email. Pass an empty string/null to provider, admin, and secretary email paths.
2. Attach an ICS file only when the supplied stream is non-empty. Empty or whitespace-only content must not create a zero-byte `.ics` attachment.
3. Apply the same customer-only routing to each notification path that currently sends an appointment ICS. Do not add an ICS attachment to deleted-appointment messages if the target does not currently generate one.
4. Preserve the target's recipient selection, per-recipient send/error handling, ICS generation, CalDAV/Google synchronization, UID, sequence, and appointment data.
5. Do not remove ICS download/calendar functionality from the public booking flow; this issue changes email recipients only.

## Acceptance criteria

- The customer receives one valid appointment ICS attachment when the target notification path supplies one.
- Provider/admin/secretary emails contain no ICS attachment.
- Empty/whitespace ICS data produces no attachment.
- Other email content, notification decisions, and calendar integrations remain unchanged.
