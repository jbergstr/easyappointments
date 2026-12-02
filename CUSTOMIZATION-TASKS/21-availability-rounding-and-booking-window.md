# Prompt: Implement `CUSTOMIZATIONS/21-availability-rounding-and-booking-window.md`

Read the referenced specification in full and treat it as the scope for this task.

## Before making changes

1. Review the specification's quality against the current repository. If its rounding boundaries, timezone basis, scope, or acceptance criteria are unclear, incomplete, or contradictory, do not edit files or create a branch; ask for instructions in chat and stop.
2. Inspect the current 1.6.1 availability code and determine whether each specified behavior is still missing, already implemented, or superseded by earlier work. Do not assume it is relevant merely because it appears in the 1.4.3 change list. If all behavior is already present or obsolete, report evidence and stop without creating a branch. If only one specified behavior remains, implement only that part.
3. Check the worktree and branch state. Preserve unrelated changes. If they could be affected, or if `feature/21-availability-rounding-and-booking-window` already exists, stop and ask before proceeding.
4. If the gates above pass, create and check out a new branch named exactly `feature/21-availability-rounding-and-booking-window`, based on the current intended branch.

## Implement

Implement only the outstanding behavior in `Availability`, preserving 1.6.1 overlap, multi-attendant, blocked-period, and provider-timezone fixes except for the explicitly specified advance-timeout comparison. Add focused unit tests for quarter-hour boundaries, rollover, timezone basis, and DST; update `CHANGELOG.md` under `[Unreleased]` for user-facing behavior and run the narrowest applicable tests.

## Independent review and completion

After implementation and validation, perform a separate, independent review of the complete diff, checking interval boundaries, stored-data immutability, timezone scope, and regressions. If the review finds any problem, report the findings in chat and wait for instructions; do not fix further or commit. If the review finds no problems, stage only this task's changes and commit them to `feature/21-availability-rounding-and-booking-window` using the configured Git identity and a conventional commit message. Do not push unless asked.
