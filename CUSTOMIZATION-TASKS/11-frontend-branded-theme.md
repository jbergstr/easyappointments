# Prompt: Implement `CUSTOMIZATIONS/11-frontend-branded-theme.md`

Read the referenced specification in full and treat it as the scope for this task.

Reference: The EA 1.4.3 working copy is at `C:\Users\jbergstr\Documents\Dev\ea143`. Consult its code or other files as useful historical context; the specification and current 1.6.1 code define the target behavior, so do not copy old code wholesale.

## Before making changes

1. Review the specification's quality against the current repository. If its behavior, boundaries, dependencies, assets, or acceptance criteria are unclear, incomplete, or contradictory in a way that affects implementation, do not edit files or create a branch; ask for instructions in chat and stop.
2. Inspect the current 1.6.1 code and determine whether the specified theme is still missing, already implemented, or superseded by earlier work. Do not assume it is relevant merely because it appears in the 1.4.3 change list. If already satisfied or obsolete, report evidence and stop without creating a branch. If only a clearly defined portion remains, limit work to that portion.
3. Check the worktree and branch state. Preserve unrelated changes. If they could be affected, or if `feature/11-frontend-branded-theme` already exists, stop and ask before proceeding.
4. If the gates above pass, create and check out a new branch named exactly `feature/11-frontend-branded-theme`, based on the current intended branch.

## Implement

Implement only this specification in the current target architecture. Use the existing SCSS/build pipeline, preserve accessibility and dynamic company styling, and do not copy old files wholesale. Update directly related documentation, rebuild and include generated CSS as required, and update `CHANGELOG.md` under `[Unreleased]` for user-facing behavior. Run available non-test build checks as appropriate.

Do not create unit tests or attempt to run test harnesses or test suites. This workstation has no PHP runtime or application database. Limit local verification to available non-test checks (such as source review, static analysis, linting, or asset builds where applicable), and state that end-to-end behavior still needs validation in a staging environment.

## Independent review and completion

After implementation and validation, perform a separate, independent review of the complete diff against the specification, including responsive behavior, accessibility, asset paths, generated output, and regressions. If the review finds any problem, report the findings in chat and wait for instructions; do not fix further or commit. If the review finds no problems, stage only this task's changes and commit them to `feature/11-frontend-branded-theme` using the configured Git identity and a conventional commit message. Do not push unless asked.
