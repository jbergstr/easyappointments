# Issue: Add responsive backend calendar styles and cache metadata

## Goal

Port the source responsive backend calendar stylesheet and no-cache metadata to the 1.6.1 backend layout, translating old Bootstrap/FullCalendar selectors to the current markup.

## Target files

- A target SCSS source such as `assets/css/backend_mobile.scss` and its generated CSS output
- `application/views/layouts/backend_layout.php`
- Current calendar toolbar/FullCalendar DOM selectors

## Required behavior

1. Load the generated responsive stylesheet after the main backend stylesheet. Follow the target build convention and commit both SCSS source and generated CSS.
2. At widths up to 576px, reproduce the source layout: compact calendar toolbar padding/margins, inline/flexible toolbar controls, narrow button padding, calendar horizontal margin `0 -16px`, compact FullCalendar toolbar spacing, 18px title, 12px day headings, event title at 10px/700, and a 1px-high footer.
3. At widths 577px and wider, hide the backend footer and use the source desktop event title styling (12px/600). On both ranges, use the source event colors: regular event `#bde`, note event `#dfa`, and working-plan exception `#edb`; remove background images for exception events.
4. On mobile, working-plan exceptions use 10px bold text; keep the `🗝️` marker from issue 16 and ensure both remain legible.
5. Adapt selectors to the target Bootstrap and FullCalendar versions; do not copy old `.fc-day-header`/toolbar selectors if they no longer match. Use non-overlapping media conditions at 576px and 577px.
6. Add `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`, and `Expires: 0` metadata to the authenticated backend layout as in the source customization. Do not disable browser caching of static assets.

## Acceptance criteria

- At 375px, 576px, 577px, tablet, and desktop widths, the toolbar and calendar remain usable without clipping or horizontal overflow.
- Footer behavior and event colors/typography match the specified breakpoint behavior.
- Exception labels and note-event styling remain readable in both calendar views.
- Authenticated backend HTML includes no-cache metadata while static asset caching remains unaffected.
