# Prompt: Implement `CUSTOMIZATIONS/18-backend-responsive-calendar-styles.md`

Read the referenced specification in full and treat it as the scope for this task.

Reference: The EA 1.4.3 working copy is at `C:\Users\jbergstr\Documents\Dev\ea143`. Consult its code or other files as useful historical context; the specification and current 1.6.1 code define the target behavior, so do not copy old code wholesale.

## Before making changes

1. Review the specification's quality against the current repository. If its breakpoints, target selectors, cache scope, generated assets, or acceptance criteria are unclear, incomplete, or contradictory, do not edit files or create a branch; ask for instructions in chat and stop.
2. Inspect the current 1.6.1 code and determine whether the specified behavior is still missing, already implemented, or superseded by earlier work. Do not assume it is relevant merely because it appears in the 1.4.3 change list. If already satisfied or obsolete, report evidence and stop without creating a branch. If only a clearly defined portion remains, limit work to that portion.
3. Check the worktree and branch state. Preserve unrelated changes. If they could be affected, or if `feature/18-backend-responsive-calendar-styles` already exists, stop and ask before proceeding.
4. If the gates above pass, create and check out a new branch named exactly `feature/18-backend-responsive-calendar-styles`, based on the current intended branch.

## Implement

Implement only this specification using target Bootstrap/FullCalendar selectors and the existing CSS build pipeline. Preserve static asset caching and scope no-cache metadata to backend HTML. Rebuild generated CSS and update `CHANGELOG.md` under `[Unreleased]` for user-facing behavior, then run available non-test build/check commands as appropriate.

Do not create unit tests or attempt to run test harnesses or test suites. This workstation has no PHP runtime or application database. Limit local verification to available non-test checks (such as source review, static analysis, linting, or asset builds where applicable), and state that end-to-end behavior still needs validation in a staging environment.

## Independent review and completion

After implementation and validation, perform a separate, independent review of the complete diff, checking mobile/tablet/desktop behavior, breakpoint boundaries, footer visibility, generated output, and regressions. If the review finds any problem, report the findings in chat and wait for instructions; do not fix further or commit. If the review finds no problems, stage only this task's changes and commit them to `feature/18-backend-responsive-calendar-styles` using the configured Git identity and a conventional commit message. Do not push unless asked.
