# Prompt: Implement `CUSTOMIZATIONS/22-notification-routing-and-logging.md`

Read the referenced specification in full and treat it as the scope for this task.

Reference: The EA 1.4.3 working copy is at `C:\Users\jbergstr\Documents\Dev\ea143`. Consult its code or other files as useful historical context; the specification and current 1.6.1 code define the target behavior, so do not copy old code wholesale.

## Before making changes

1. Review the specification's quality against the current repository. If the recipient scope, notification types, logging rules, or acceptance criteria are unclear, incomplete, or contradictory, do not edit files or create a branch; ask for instructions in chat and stop.
2. Inspect the current 1.6.1 notification code and determine whether the specified behavior is still missing, already implemented, or superseded by earlier work. Do not assume it is relevant merely because it appears in the 1.4.3 change list. If already satisfied or obsolete, report evidence and stop without creating a branch. If only a clearly defined portion remains, limit work to that portion.
3. Check the worktree and branch state. Preserve unrelated changes. If they could be affected, or if `feature/22-notification-routing-and-logging` already exists, stop and ask before proceeding.
4. If the gates above pass, create and check out a new branch named exactly `feature/22-notification-routing-and-logging`, based on the current intended branch.

## Implement

Implement only the source-exact recipient rule: skip an admin notification when its stored email exactly equals the provider's stored email, for saved/deleted notifications. Do not deduplicate other role pairs or add the obsolete `allow_notification` checkbox/gate. Preserve built-in notify-users prompts, per-recipient handling, and privacy-safe logs. Update directly related documentation and `CHANGELOG.md` under `[Unreleased]` for user-facing behavior, then run available non-test checks as appropriate.

Do not create unit tests or attempt to run test harnesses or test suites. This workstation has no PHP runtime or application database. Limit local verification to available non-test checks (such as source review, static analysis, linting, or asset builds where applicable), and state that end-to-end behavior still needs validation in a staging environment.

## Independent review and completion

After implementation and validation, perform a separate, independent review of the complete diff, checking exact recipient scope, no unintended cross-role suppression, log privacy, and notification regressions. If the review finds any problem, report the findings in chat and wait for instructions; do not fix further or commit. If the review finds no problems, stage only this task's changes and commit them to `feature/22-notification-routing-and-logging` using the configured Git identity and a conventional commit message. Do not push unless asked.
