# Issue: Port the custom booking wizard and manage-mode flow

## Goal

Port the 1.4.3 booking interactions into the 1.6.1 booking components without bypassing the target's validation, CAPTCHA/ALTCHA, legal consent, CSRF, or rescheduling protections.

## Target files

- `application/views/components/booking_type_step.php`, `booking_time_step.php`, `booking_info_step.php`, `booking_final_step.php`, and `booking_cancellation_frame.php`
- `assets/js/pages/booking.js`
- `assets/js/http/booking_http_client.js`

## Required behavior

1. For a new public booking, set the timezone value used to display/select slots to `UTC` and hide its control. Do not remove the timezone value from the request or bypass the target's provider/customer timezone conversion. In manage/reschedule mode, retain the timezone value already restored from the existing appointment/customer rather than silently changing the saved appointment's clock time.
2. Hide the provider selector when exactly one eligible provider remains. Keep its selected provider value in the form and continue using the normal provider-change and availability-refresh path.
3. When a service is selected, recalculate unavailable dates and available hours and keep the time area hidden until the new result is ready (the loading/empty-state details are in issue 4). Selecting a time slot advances to customer information. Show a summary containing the chosen service and selected date/time on both the date/time and customer-information steps. Refresh the summary whenever the target booking data changes, including `formDataUpdated` and rescheduling prefill.
4. Keep booking submission in the customer-information flow as in the source customization; hide or relocate the old next/confirm controls so there is one clear primary action. Preserve all target submission checks: validate required customer fields, update the target confirmation data, then submit through the existing booking request. Keep required terms/privacy consent and CAPTCHA/ALTCHA checks in the same submission path; do not remove or bypass them to move the submit control.
5. In manage mode, initially show the appointment's change/cancel controls and keep the booking wizard hidden. An explicit edit action reveals the wizard and hides the initial control frame. Remove the personal-data deletion block from this booking/manage screen only; do not remove the privacy endpoint or other customer-data-retention behavior.
6. Keep the target cancellation action, appointment hash validation, and rescheduling save flow intact. Preserve the 1.6.1 fixes that reselect the saved date/time and successfully save a reschedule (#1940).
7. In `calculateEndDatetime`, verify that the selected service exists before reading `service.duration`. If it does not, do not throw or produce an end time; leave the target validation/message path to request a service selection. With a valid service, retain the existing duration-based end-time calculation.

## Acceptance criteria

- New booking uses hidden UTC selection; manage/reschedule preserves the existing appointment's date/time and customer data.
- A single provider is selected and hidden; multiple-provider choice remains visible.
- Choosing a slot advances to customer details and both summaries stay synchronized after edits and rescheduling prefill.
- Invalid fields, CAPTCHA/ALTCHA, consent, and server-side hash checks still prevent submission as designed.
- Manage mode starts with change/cancel controls, edit reveals the booking flow, cancellation still works, and personal-data deletion is not offered in this view.
- A missing service does not cause a JavaScript exception in end-time calculation.
