# Issue: Apply the branded theme to public booking messages

## Goal

Port the source public booking message-page styling to 1.6.1 without restyling unrelated backend, login, recovery, or generic system messages.

## Target files

- `application/views/pages/booking_message.php`
- The page's style slot and the custom theme stylesheet from issue 11

## Required behavior

- Load the branded frontend theme for the public booking message page, matching the source `appointments/message.php` appearance.
- Scope added selectors to the booking message page so other views that share `message_layout.php` do not unexpectedly inherit the booking theme.
- Reuse the target message text, language, and accessibility behavior; do not hard-code translations into the view.
- Do not add duplicate `notranslate` metadata: the 1.6.1 message layout already contains it.

## Acceptance criteria

- Public booking success/error messages that use `booking_message.php` match the branded frontend typography, spacing, and colors on desktop and mobile.
- Other message-layout pages retain their current styling.
- The message text remains localized and correctly escaped.
