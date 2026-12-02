# Issue: Add duration-sorted booking service cards and campaign links

## Goal

Replace the public booking service dropdown's visible presentation with the custom card palette, while retaining the target service selector as the single source of truth for validation and booking submission.

## Target files

- `application/views/components/booking_type_step.php`
- `assets/js/pages/booking.js`
- `assets/js/http/booking_http_client.js` only if query handling belongs there
- Existing booking styles in `assets/css/frontend.scss`

## Required behavior

1. Keep the existing service `<select>` in the form for target JavaScript, validation, and server payloads, but visually hide it without disabling it.
2. Render one card per service, ordered by ascending numeric service duration. Display the service name and description. Escape names/descriptions as text; do not inject database values as HTML.
3. If a service category name starts with the literal `!`, do not render a visible card for that service. Keep the service in the hidden selector and expose its service ID, duration, and location as data attributes for link-based selection.
4. Clicking a visible card must select its underlying service ID, trigger the existing service-change path exactly once, mark only that card selected, update the selected-service summary, and advance using the existing wizard validation flow.
5. Support the custom URL parameters:
   - `d=<duration>`: auto-select only when exactly one visible service has that duration.
   - `campaign=<location>` or, if `campaign` is empty, `c=<location>`: auto-select only when exactly one hidden service has that location. When both parameters are non-empty, `campaign` takes precedence, matching the source behavior.
6. Match parameter values against parsed data values; do not concatenate untrusted query values into CSS selectors or HTML. If there are zero or multiple matches, leave normal manual service selection available.
7. Preserve the target's existing `date=<date>` preselection. `d` means service duration, not date.

## Acceptance criteria

- Services render in ascending duration order and the native selector contains all services, including hidden-category services.
- A visible card click and each successful URL preselection update the actual form selector and run the same downstream provider/availability logic as a manual selection.
- Unique `d`, `campaign`, and `c` links work; ambiguous, missing, malformed, and conflicting links do not select an arbitrary service or break the page.
- Existing `date` links continue to preselect the requested date, including when a service is also preselected.
