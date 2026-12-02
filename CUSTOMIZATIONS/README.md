# Customization specifications for Easy!Appointments 1.6.1

These files are implementation-ready specifications for the non-upstream custom behavior in the `ea143` working copy, adapted to the current 1.6.1 architecture. The source of truth for the requested behavior is `C:\Users\jbergstr\Documents\Dev\ea143\CUSTOM-CHANGES-PORTING.md` and the referenced EA 1.4.3 working tree. These documents specify behavior; they do not authorize replacing 1.6.1 files with their older counterparts.

## Specifications

| File | Scope |
| --- | --- |
| [01-public-booking-shell.md](01-public-booking-shell.md) | Branded public booking shell, links, cache headers, and favicon/logo assets |
| [02-booking-service-cards-and-links.md](02-booking-service-cards-and-links.md) | Duration-sorted service cards, hidden campaign services, and `d`/`campaign`/`c` links |
| [03-booking-flow-and-manage-mode.md](03-booking-flow-and-manage-mode.md) | UTC booking display, provider visibility, wizard transitions, summaries, manage mode, and service guard |
| [04-booking-availability-feedback.md](04-booking-availability-feedback.md) | Loading/empty-state behavior while availability is calculated |
| [05-customer-marketing-preference.md](05-customer-marketing-preference.md) | Persisted `allow_marketing` customer preference on public and backend forms |
| [06-dmy-date-format.md](06-dmy-date-format.md) | DMY date strings use dots without changing stored date/time values |
| [07-translation-overrides.md](07-translation-overrides.md) | English/Finnish booking, marketing, and working-plan wording changes |
| [08-booking-confirmation-summary.md](08-booking-confirmation-summary.md) | Branded success page with provider-timezone date and service summary |
| [09-booking-message-theme.md](09-booking-message-theme.md) | Branded public booking message-page styling |
| [10-frontend-base-theme.md](10-frontend-base-theme.md) | Booking base typography, service palette, availability grid, and summaries |
| [11-frontend-branded-theme.md](11-frontend-branded-theme.md) | Additional branded theme for booking, confirmation, and cancellation states |
| [12-calendar-toolbar-and-service-order.md](12-calendar-toolbar-and-service-order.md) | Backend calendar toolbar sizing and duration-sorted service filter |
| [13-appointment-modal-native-datetimes.md](13-appointment-modal-native-datetimes.md) | Native appointment date/time fields and duration-preserving edits |
| [14-unavailability-modal-native-datetimes.md](14-unavailability-modal-native-datetimes.md) | Native unavailability date/time fields and one-hour default |
| [15-working-plan-exception-native-dates.md](15-working-plan-exception-native-dates.md) | Native exception date/time controls, retaining 1.6.1 multi-date data |
| [16-default-calendar-presentation.md](16-default-calendar-presentation.md) | Default calendar titles, notes, exception events, workweek view, and refresh indicator |
| [17-table-calendar-slot-selection.md](17-table-calendar-slot-selection.md) | Table-view hours and service selection from dragged time ranges |
| [18-backend-responsive-calendar-styles.md](18-backend-responsive-calendar-styles.md) | Mobile/desktop calendar layout, footer behavior, and backend cache headers |
| [19-calendar-customer-notes-highlight.md](19-calendar-customer-notes-highlight.md) | Note-event border and pale-green styling |
| [20-hide-backend-timezone-and-location-controls.md](20-hide-backend-timezone-and-location-controls.md) | Hide selected backend timezone/location controls without removing data |
| [21-availability-rounding-and-booking-window.md](21-availability-rounding-and-booking-window.md) | Quarter-hour blocked-end rounding and server-time advance-timeout comparison |
| [22-notification-routing-and-logging.md](22-notification-routing-and-logging.md) | Avoid duplicate provider/admin mail and log recipient decisions |
| [23-customer-only-ics-attachments.md](23-customer-only-ics-attachments.md) | Attach non-empty appointment ICS only to customer email |
| [24-ics-content-and-reminders.md](24-ics-content-and-reminders.md) | ICS summary, attendee flags, reminder alarms, and the source timezone behavior |
| [25-email-date-and-timezone-presentation.md](25-email-date-and-timezone-presentation.md) | Email date/time formatting and removal of timezone rows |
| [26-disable-development-error-display.md](26-disable-development-error-display.md) | Keep PHP errors logged but suppress them in development responses |
| [27-empty-index-page-setting.md](27-empty-index-page-setting.md) | Remove `index.php` from generated URLs when rewrite rules are available |
| [28-enable-smtp-transport.md](28-enable-smtp-transport.md) | Enable SMTP using destination-installation mail-server settings |

## Existing 1.6.1 behavior to preserve (no duplicate specification)

- `booking_layout.php` and `message_layout.php` already include Google `notranslate` metadata. Do not add a second translation-metadata change.
- 1.6.1 already asks whether to notify users when appointments are created, updated, or deleted. Do not port the old `allow_notification` checkbox/request gate or show a second prompt; retain the built-in prompt and its notification argument.
- Appointment notes are already included in 1.6.1 email templates (#1881). The email specification changes the timezone/date presentation only; keep the existing notes content.
- The booking page already accepts `date` for date preselection. Keep it alongside the custom `d` duration and `campaign`/`c` service-location parameters.
- Preserve the 1.6.1 rescheduling selection/save fixes (#1940), including the selected date and time.
- Preserve multi-date working-plan exceptions and update-in-place behavior (#1958); the native-input specification must not restore the older single-date model.
- The Swedish `appointment_link_title` already has the desired punctuation in 1.6.1, so it is intentionally omitted from the translation issue.
- Keep current target email delivery isolation and error handling per recipient. The old `Send() === false`/`RuntimeException` implementation is not portable to the target mail service and is not specified for reintroduction.
- Recipient deduplication is intentionally limited to the source rule: skip an admin email only when its stored address exactly matches the provider's. Do not deduplicate across other role pairs.
- Keep target ICS UID/CalDAV UID selection and `SEQUENCE` generation. Specification 24 treats the default-timezone `DateTime` change as the 1.4.3 ICS time-shift correction, requires a serialized-output regression test, and keeps the separate 60-minute alarm adjustment distinct; it does not replace the target ICS implementation wholesale.

## Explicit behavior changes and implementation dependencies

- Specification 21 intentionally records the source's PHP-default-timezone advance-booking comparison. Specification 24 records the 1.4.3 ICS time-shift correction: its regression test must prove that serialized appointment times do not shift when PHP default and provider timezones differ, while retaining provider calendar timezone metadata. Do not treat the ICS change as a request to display a different appointment time.
- The marketing preference requires a `users.allow_marketing` schema column plus API/model persistence; a checkbox alone is insufficient. The next migration number on the reviewed target is `070`.
- Branding assets, support/privacy copy, home URL, and SMTP endpoint are installation-specific. Use the actual source assets/copy when still desired, and confirm destination SMTP settings rather than embedding guessed credentials or copying secrets.
- SCSS changes must use the target build pipeline and commit generated CSS as required by the repository. No application code has been changed as part of these specifications.
