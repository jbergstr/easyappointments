# Issue: Port the custom base booking styles

## Goal

Recreate the source `assets/css/frontend.css` base styling in the 1.6.1 SCSS/build structure. This is separate from the additional 2024 branded theme in issue 11.

## Target files

- `assets/css/frontend.scss`
- The generated frontend CSS committed by the repository build
- `application/views/layouts/booking_layout.php` only if a stylesheet load-order adjustment is required

## Required behavior

1. Load Albert Sans and Quicksand as in the source theme, with robust system-font fallbacks.
2. Apply the source base font and booking header/step colors.
3. Display selectable available hours as a four-column grid on desktop, with sensible responsive behavior and no horizontal overflow on small screens.
4. Style the service palette cards, selected service description panels, and selected service/time summary boxes used by issues 2 and 3.
5. Keep the existing target company-color customization and accessibility states (focus, disabled, selected) working. The later branded theme may override these base rules as specified in issue 11.
6. Use the target SCSS source and build pipeline; do not make a generated stylesheet the only maintained source.

## Acceptance criteria

- Service cards, available-hour buttons, selected-service descriptions, and booking summaries match the source base visual hierarchy.
- Available hours form four columns at desktop widths and remain usable without overflow on mobile.
- Existing validation/error states, keyboard focus, date-picker behavior, and company branding remain visible.
- The generated CSS is rebuilt and committed alongside the SCSS source.
