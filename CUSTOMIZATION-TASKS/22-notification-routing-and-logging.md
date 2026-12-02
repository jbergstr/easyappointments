# Prompt: Implement `CUSTOMIZATIONS/22-notification-routing-and-logging.md`

Read the referenced specification in full and treat it as the scope for this task.

Reference: The EA 1.4.3 working copy is at `C:\Users\jbergstr\Documents\Dev\ea143`. Consult its code or other files as useful historical context; the specification and current 1.6.1 code define the target behavior, so do not copy old code wholesale.

## Before making changes

1. Review the specification's quality against the current repository. If the recipient scope, notification types, logging rules, or acceptance criteria are unclear, incomplete, or contradictory, do not edit files or create a branch; ask for instructions in chat and stop.
2. Inspect the current 1.6.1 notification code and determine whether the specified behavior is still missing, already implemented, or superseded by earlier work. Do not assume it is relevant merely because it appears in the 1.4.3 change list. If already satisfied or obsolete, report evidence and stop without creating a branch. If only a clearly defined portion remains, limit work to that portion.
3. Check the worktree and branch state. Preserve unrelated changes. If they could be affected, or if `feature/22-notification-routing-and-logging` already exists, stop and ask before proceeding.
4. If the gates above pass, create and check out a new branch named exactly `feature/22-notification-routing-and-logging`, based on the current intended branch.

## Implement

Implement only the source-exact recipient rule: skip an admin notification when its stored email exactly equals the provider's stored email, for saved/deleted notifications. Do not deduplicate other role pairs or add the obsolete `allow_notification` checkbox/gate. Preserve built-in notify-users prompts, per-recipient handling, and privacy-safe logs. Update directly related documentation and `CHANGELOG.md` under `[Unreleased]` for user-facing behavior.

Do not create unit tests or attempt to run test suites/harnesses. Do not invoke NPM, Node.js, other package managers or runtimes, or linters; do not install them or check whether they are available. Do not build or compile anything. No PHP runtime, application database, or applicable build tools are available here. Use code review only for local verification; note that end-to-end testing remains for staging.

Asset editing rules: If CSS changes are needed, edit only the appropriate non-minified `.css` file; minified assets are disabled. Do not read or edit SCSS files requiring compilation. If JavaScript changes are needed, edit only the appropriate non-minified `.js` file; minified assets are disabled. Do not edit minified assets.

## Independent review and completion

After implementation and validation, perform a separate, independent review of the complete diff, checking exact recipient scope, no unintended cross-role suppression, log privacy, and notification regressions. If the review finds any problem, report the findings in chat and wait for instructions; do not fix further or commit. If the review finds no problems, stage only this task's changes and commit them to `feature/22-notification-routing-and-logging` using the configured Git identity and a conventional commit message. Do not push unless asked.
