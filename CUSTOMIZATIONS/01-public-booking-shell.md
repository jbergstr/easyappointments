# Issue: Apply the custom public booking shell

## Goal

Recreate the branded public booking shell from the EA 1.4.3 working copy using the 1.6.1 layouts and components. This is a presentation change; it must not replace the current booking controller or booking flow.

## Target files

- `application/views/layouts/booking_layout.php`
- `application/views/components/booking_header.php` and `booking_footer.php` (or the equivalent current header/footer components)
- The current public booking page's layout/style slots
- Brand assets referenced by the source working copy under `assets/img/` and `images/`

## Required behavior

1. Port the site's home link, logo, booking-help text, privacy/footer wording, and custom favicon from `ea143`'s `application/views/appointments/book.php`; use the actual values and assets from that working copy rather than inventing new copy or URLs.
2. Include the source brand assets when they are still required: `favicon_proud.ico`, `logo_80.png`, `logo_256.png`, and `logo_gray_cropped.png`. Keep asset paths valid under the target `asset_url()`/build conventions.
3. Hide the backend/login link on the public booking shell only. Keep the language selector, public booking controls, and configured legal/privacy links usable.
4. Add `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`, and `Expires: 0` metadata to public booking responses as in the source customization. Do not add these tags globally to unrelated message, login, or recovery pages.
5. Do not duplicate Google translation-suppression metadata: the target booking layout already includes `google`'s `notranslate` metadata.

## Acceptance criteria

- The public booking page displays the intended brand, home link, help text, footer/privacy wording, and favicon on desktop and mobile.
- No backend/login link is shown on the public booking shell; language and legal/privacy controls still work.
- The response includes the requested no-cache metadata.
- The target booking route, embedded-booking behavior, current `date` query preselection, and existing company logo/color configuration continue to work.
