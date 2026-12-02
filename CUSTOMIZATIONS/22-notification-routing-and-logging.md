# Issue: Avoid duplicate provider/admin notifications and log recipient decisions

## Goal

Port the custom admin/provider duplicate suppression and notification decision logging into the 1.6.1 notification service without changing its recipient rules or built-in notify-users prompts.

## Target files

- `application/libraries/Notifications.php`
- Focused unit tests for notification recipient selection/logging

## Required behavior

1. For appointment-saved and appointment-deleted notifications, skip the admin email when that admin's normalized email address equals the appointment provider's email address. Normalize by trimming and comparing case-insensitively. Continue sending the provider notification; continue sending to other eligible admins.
2. Add debug-level log entries for recipient send/skip decisions, including notification type, recipient role, and a non-sensitive reason (for example, provider/admin duplicate, recipient opted out, or secretary not assigned). Do not log email addresses, appointment/customer contents, secrets, or full message bodies.
3. Preserve existing customer opt-out, provider/secretary assignment, authorization, delivery order, and per-recipient exception handling. A failure for one recipient must not prevent other eligible recipients from being processed.
4. Do not add or honor the old calendar `allow_notification` checkbox/request gate. Keep the 1.6.1 native yes/no prompts for creation, update, and deletion as the sole user choice for the notification fan-out.
5. Keep attachment routing as specified separately in issue 23.

## Acceptance criteria

- When an admin and provider share an email address, one provider message is sent and no duplicate admin message is sent for saved and deleted appointments.
- Other admins and eligible secretaries/customers still receive the same messages under target rules.
- Debug logs identify send/skip decisions without containing recipient addresses or customer/appointment data.
- Existing notification dialogs and per-recipient failure isolation remain unchanged.
