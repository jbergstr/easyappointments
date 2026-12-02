# Issue: Hide selected backend timezone and appointment-location controls

## Goal

Recreate the source UI's hidden timezone/location controls while keeping all target data, API fields, and timezone calculations intact.

## Target files

- `application/views/pages/general_settings.php`
- `application/views/pages/providers.php`, `secretaries.php`, and `admins.php`
- `application/views/pages/customers.php`
- `application/views/components/appointments_modal.php`
- `application/views/components/unavailabilities_modal.php`
- Corresponding page/modal JavaScript only where hidden fields are populated or serialized

## Required behavior

1. Hide the general/default timezone setting and provider, secretary, and administrator timezone form groups that correspond to the source customization.
2. Hide the customer timezone control on the backend customer form, the appointment modal's provider/customer timezone display controls, and the unavailability modal's timezone display controls.
3. Hide the appointment location form group in the calendar appointment modal. Keep the existing location value, API payload, database field, and email/calendar uses intact.
4. Hiding is presentation-only: retain timezone values in forms/models/requests where the target needs them. Do not remove timezone from allow-lists, reset saved timezone values, or replace backend timezone calculations with UTC.
5. Do not change the separate public-booking UTC behavior in issue 3. Do not hide unrelated account timezone settings unless they are the exact corresponding source field.
6. Use target layout classes rather than deleting markup or server fields, and ensure required hidden inputs are not accidentally made impossible to submit.

## Acceptance criteria

- The specified settings/user/customer/modal controls are not visible in the backend UI.
- Existing provider/customer timezone values continue to round-trip through edit/save and remain available to scheduling, emails, and calendar rendering.
- Appointment location data is retained and still reaches existing integrations even though its modal control is hidden.
- Other user fields and calendar workflows remain unchanged.
