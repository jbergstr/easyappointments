# Issue: Add the custom booking confirmation summary

## Goal

Adapt the custom success-page summary to the 1.6.1 booking confirmation controller/view and apply it only after a successful public booking.

## Target files

- `application/controllers/Booking_confirmation.php`
- `application/views/pages/booking_confirmation.php`
- The confirmation view's stylesheet/meta slots in `application/views/layouts/message_layout.php` (page-specific use only)

## Required behavior

1. Load the confirmed appointment's service and provider from the existing validated booking confirmation data; do not trust unvalidated query parameters for display data.
2. Provide a formatted appointment-start description in the provider's timezone using `d.m.Y H:i`, plus the service name. Use the target's date/time APIs and escape all dynamic output as required by the existing confirmation view.
3. Display the date/time and service summary in the branded confirmation page. Preserve the target's success text, return-to-booking link, analytics hooks, and confirmation workflow.
4. Hide the `Add to Google Calendar` button on this public success page, matching the source customization. Do not disable Google Calendar integration or change its setting for other flows.
5. Add `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`, and `Expires: 0` metadata to this confirmation response only. Do not add the metadata to every message page.
6. The target message layout already supplies Google `notranslate` metadata; do not add another copy.

## Acceptance criteria

- Successful bookings show the correct service and provider-local appointment date/time.
- The Google Calendar button is not displayed on this confirmation page, but other Google Calendar features remain unchanged.
- Dynamic service/date text remains escaped, and failed/invalid confirmation requests do not reveal another appointment's data.
- The page includes the requested no-cache metadata and retains its booking/analytics links.
