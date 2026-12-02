# Issue: Port availability end rounding and advance-timeout comparison

## Goal

Implement the two distinct `Availability` customizations from the source: round appointment blocking ends up to a quarter-hour and evaluate `book_advance_timeout` in PHP's default timezone.

## Target files

- `application/libraries/Availability.php`
- Focused tests under `tests/Unit` for availability calculations

## Required behavior

### Quarter-hour rounding

1. Before an existing appointment end is used to block a slot, round its minute component upward to the next 15-minute boundary only when it is not already divisible by 15.
2. Examples: `10:00`, `10:15`, `10:30`, and `10:45` remain unchanged; `10:07` becomes `10:15`, `10:29` becomes `10:30`, `10:31` becomes `10:45`, and `10:52` becomes `11:00` (with the correct date rollover at midnight).
3. Do not round appointment start times or mutate the persisted appointment. Apply the adjustment only to the derived blocking interval.
4. Preserve 1.6.1 handling for multi-attendant services, overlapping shorter appointments, blocked periods, and unavailability records.

### Advance-booking timeout

1. For `book_advance_timeout`, construct both the threshold time and candidate available-slot time using PHP's default timezone, matching the source customization; do not convert either value to the provider timezone for this comparison.
2. Keep the change limited to this availability rule. Do not alter the separate manage-mode/rescheduling lock or other provider-timezone calculations.
3. Treat this as an intentional server-local behavior change from 1.6.1. Tests must set a PHP default timezone different from the provider timezone and prove which slots pass/fail.

## Acceptance criteria

- Off-grid appointment ends block through the next quarter-hour, including hour/day rollover, without altering stored records.
- Exact quarter-hour ends remain unchanged.
- Overlapping/multi-attendant/blocked-period regressions covered by 1.6.1 remain fixed.
- Advance-timeout decisions use PHP default timezone even when it differs from provider timezone; behavior around daylight-saving transitions is explicitly tested.
