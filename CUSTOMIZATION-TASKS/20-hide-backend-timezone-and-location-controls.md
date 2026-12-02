# Prompt: Implement `CUSTOMIZATIONS/20-hide-backend-timezone-and-location-controls.md`

Read the referenced specification in full and treat it as the scope for this task.

Reference: The EA 1.4.3 working copy is at `C:\Users\jbergstr\Documents\Dev\ea143`. Consult its code or other files as useful historical context; the specification and current 1.6.1 code define the target behavior, so do not copy old code wholesale.

## Before making changes

1. Review the specification's quality against the current repository. If its exact controls, data-preservation requirements, or acceptance criteria are unclear, incomplete, or contradictory, do not edit files or create a branch; ask for instructions in chat and stop.
2. Inspect the current 1.6.1 code and determine whether the specified behavior is still missing, already implemented, or superseded by earlier work. Do not assume it is relevant merely because it appears in the 1.4.3 change list. If already satisfied or obsolete, report evidence and stop without creating a branch. If only a clearly defined portion remains, limit work to that portion.
3. Check the worktree and branch state. Preserve unrelated changes. If they could be affected, or if `feature/20-hide-backend-timezone-and-location-controls` already exists, stop and ask before proceeding.
4. If the gates above pass, create and check out a new branch named exactly `feature/20-hide-backend-timezone-and-location-controls`, based on the current intended branch.

## Implement

Implement only the specified presentation changes. Keep timezone and location data in models, APIs, payloads, and scheduling calculations; do not change unrelated account controls. Update relevant documentation and `CHANGELOG.md` under `[Unreleased]` for user-facing behavior.

Do not create unit tests or attempt to run test suites/harnesses. Do not invoke NPM, Node.js, other package managers or runtimes, or linters; do not install them or check whether they are available. Do not build or compile anything. No PHP runtime, application database, or applicable build tools are available here. Use code review only for local verification; note that end-to-end testing remains for staging.

Asset editing rules: If CSS changes are needed, edit only the appropriate non-minified `.css` file; minified assets are disabled. Do not read or edit SCSS files requiring compilation. If JavaScript changes are needed, edit only the appropriate non-minified `.js` file; minified assets are disabled. Do not edit minified assets.

## Independent review and completion

After implementation and validation, perform a separate, independent review of the complete diff, verifying all specified controls are hidden while values still round-trip and remain available to integrations. If the review finds any problem, report the findings in chat and wait for instructions; do not fix further or commit. If the review finds no problems, stage only this task's changes and commit them to `feature/20-hide-backend-timezone-and-location-controls` using the configured Git identity and a conventional commit message. Do not push unless asked.
