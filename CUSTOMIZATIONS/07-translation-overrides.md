# Issue: Port the scoped English and Finnish translation changes

## Goal

Apply only the wording changes from the EA 1.4.3 custom diff to the corresponding 1.6.1 translation keys. Do not replace either translation file wholesale or overwrite unrelated 1.6.1 translations.

## Target files

- `application/language/english/translations_lang.php`
- `application/language/finnish/translations_lang.php`

## Required English values

Set/add these keys exactly:

- `cancel_appointment_hint`: `Choose below whether you want to change or cancel your booking.`
- `cancel_appointment_header`: `Change or Cancel Booking`
- `editing_appointment_header`: `ℹ️ You are changing your booking`
- `appointment_edit_command`: `✏️ Change booking`
- `appointment_cancel_command`: `🗑️ Cancel booking`
- `allow_marketing`: `Send me useful deals to my email occasionally`

## Required Finnish values

Set/add these keys exactly:

- `minutes`: `min`
- `cancel_appointment_hint`: `Valitse alta, haluatko muuttaa vai perua varauksesi.`
- `cancel_appointment_header`: `Muuta tai peru varaus`
- `editing_appointment_header`: `ℹ️ Olet muuttamassa ajanvaraustasi`
- `appointment_edit_command`: `✏️ Muuta varausta`
- `appointment_cancel_command`: `🗑️ Peru varaus`
- `appointment_removed_from_schedule`: `Varaus poistettiin yrityksen varauskirjasta.`
- `appointment_details_title`: `Varauksen tiedot`
- `all_day`: the empty string `''`
- `start_date_time`: `Alkupäivämäärä ja -aika`
- `end_date_time`: `Loppupäivä ja -aika`
- `reset_working_plan`: `Palauta työaikasuunnitelma oletusarvoihinsa.`
- `working_plan_exception`: `Työaikapoikkeus`
- `working_plan_exceptions`: `Työaikapoikkeukset`
- `working_plan_exceptions_hint`: `Lisää työaikoihin poikkeava, suunnitelman ulkopuolinen päivä.`
- `new_working_plan_exception_title`: `Uusi työaikapoikkeus`
- `working_plan_exception_saved`: `Työaikapoikkeus tallennettiin onnistuneesti.`
- `working_plan_exception_deleted`: `Työaikapoikkeus poistettiin onnistuneesti.`
- `add_working_plan_exceptions_during_each_day`: `Lisää työaikasuunnitelman ulkopuolinen työaikapoikkeus.`
- `add_working_plan_exception`: `Lisää työaikapoikkeus`
- `check_spam_folder`: `Tarkasta roskapostikansiosi, jos vahvistusviesti ei ole saapunut muutaman minuutin kuluttua.`
- `allow_marketing`: `Lähettäkää sähköpostiini hyödyllisiä tarjouksia silloin tällöin`

## Constraints and acceptance criteria

- Keep all 1.6.1-only keys and wording not listed above unchanged.
- Preserve the intentionally empty Finnish `all_day` value; do not replace it with a translated label as part of this issue.
- The English and Finnish manage-booking controls render their matching labels, and Finnish working-plan/date labels show the exact values above.
- Do not create a Swedish translation edit: the Swedish `appointment_link_title` punctuation is already correct in 1.6.1.
