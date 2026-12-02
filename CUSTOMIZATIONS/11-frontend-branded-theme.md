# Issue: Add the 2024 branded public theme

## Goal

Port the additional source `assets/css/frontend_2024.css` appearance to the current booking UI, confirmation page, cancellation/manage states, and booking message page.

## Target files

- A target-convention SCSS source adjacent to `assets/css/frontend.scss` (for example `assets/css/frontend_2024.scss`)
- Its generated, committed CSS output
- `application/views/layouts/booking_layout.php` and page-specific style slots for booking confirmation/message pages
- The source branded assets, including `logo_gray_cropped.png` and related logo/favicon images

## Required behavior

1. Load Marcellus and PT Serif as in the source theme, with local/system fallbacks.
2. Recreate the light gray/white layout and typography, cropped-logo treatment, and source styling for service cards, date/time selection, buttons, booking confirmation, cancellation, and manage mode.
3. Hide the target wizard step indicators where the source theme does so; keep step navigation and accessible progress information available to assistive technology.
4. Load this theme after the base frontend stylesheet so its intended overrides take effect. Apply page-specific rules to the booking confirmation/message views instead of globally changing unrelated pages that share `message_layout.php`.
5. Reuse the intended source brand assets if they are available; do not reference missing paths or create placeholder logos.
6. Use the target SCSS and CSS build pipeline and commit generated output. Keep the target's dynamic company color/style and all existing booking validation states functional.

## Acceptance criteria

- Booking, confirmation, cancellation/manage, and booking-message pages share the intended branded visual treatment at desktop and mobile widths.
- The theme loads after the base stylesheet and does not unintentionally restyle non-booking message pages.
- Wizard controls, required-field feedback, CAPTCHA/ALTCHA, legal consent, and keyboard focus remain visible and usable.
- All referenced font and image URLs resolve or have a local/system fallback.
