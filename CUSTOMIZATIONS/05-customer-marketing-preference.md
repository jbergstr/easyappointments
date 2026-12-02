# Issue: Persist the customer marketing preference

## Goal

Add the custom `allow_marketing` customer preference end-to-end. The preference must survive public booking, manage mode, backend customer editing, and API/model serialization; a checkbox-only implementation is not sufficient.

## Target files and surfaces

- New migration `application/migrations/070_add_allow_marketing_to_customers.php`
- `application/models/Customers_model.php`
- `application/controllers/Booking.php` and `application/controllers/Customers.php`
- `application/views/components/booking_info_step.php` and `application/views/pages/customers.php`
- `assets/js/pages/booking.js` and `assets/js/pages/customers.js`
- `application/language/english/translations_lang.php` and `application/language/finnish/translations_lang.php`
- Customer API resource mapping and `openapi.yml` if the REST customer schema exposes the field

## Required behavior

1. Add a boolean `allow_marketing` column to the existing `users` table (customers are user records) with a non-null default of `0`. Existing customer rows must migrate as opted out. Follow the repository's migration naming and reversible-migration patterns.
2. Add the field to the appropriate customer allow-lists, model persistence, model/API resource mapping, and public booking/manage-mode request handling. Validate it as a boolean/`0`/`1`; do not accept arbitrary values.
3. Add the public booking checkbox using the `allow_marketing` translation. It defaults checked for a new public booking, and the request serializes it as `1` when checked and `0` when unchecked. Manage mode must load the stored value and submit the user's current selection.
4. Add the backend customer create/edit checkbox. It defaults unchecked for a new customer and shows the persisted value when editing; save and reload it without changing unrelated customer fields.
5. Keep marketing consent independent from appointment-notification consent and from the target calendar's built-in notify-users prompts. Do not use `allow_marketing` to gate appointment notifications.
6. Add the field to API input/output validation and documentation wherever a customer resource is exposed. Avoid leaking or changing the value on provider/admin resources.
7. Hide the customer timezone control as described in issue 20, but retain the timezone field and existing backend payload behavior.

## Acceptance criteria

- A pre-migration customer receives `allow_marketing = 0`.
- Public create, public manage/update, and backend create/edit each persist and reload both checked and unchecked values correctly.
- Customer API reads and writes round-trip the boolean with the documented representation.
- Invalid values are rejected using repository-standard validation/error handling.
- The checkbox label is present in English and Finnish and is not confused with notification opt-in.
