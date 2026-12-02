# Prompt: Implement `CUSTOMIZATIONS/24-ics-content-and-reminders.md`

Read the referenced specification in full and treat it as the scope for this task.

Reference: The EA 1.4.3 working copy is at `C:\Users\jbergstr\Documents\Dev\ea143`. Consult its code or other files as useful historical context; the specification and current 1.6.1 code define the target behavior, so do not copy old code wholesale.

## Before making changes

1. Review the specification's quality against the current repository. If the timezone semantics, serialized output, alarm behavior, or acceptance criteria are unclear, incomplete, or contradictory, do not edit files or create a branch; ask for instructions in chat and stop.
2. Inspect the current 1.6.1 `Ics_file` code and determine whether the specified behavior is still missing or already implemented. The spec treats the appointment-time correction as required; do not reinstate a pre-implementation verification gate based on PR `alextselegidis/easyappointments#1626`, which concerns CalDAV import parsing only. If any specified behavior is already present, report evidence and implement only what remains.
3. Check the worktree and branch state. Preserve unrelated changes. If they could be affected, or if `feature/24-ics-content-and-reminders` already exists, stop and ask before proceeding.
4. If the gates above pass, create and check out a new branch named exactly `feature/24-ics-content-and-reminders`, based on the current intended branch.

## Implement

Implement only this ICS specification. Apply the source's PHP-default-timezone construction for appointment start/end while preserving provider timezone metadata, target UID/CalDAV UID and sequence behavior, and other listed ICS details. Keep event-time correction separate from the 60-minute alarm-trigger change. Update directly related documentation and `CHANGELOG.md` under `[Unreleased]` for user-facing behavior.

Do not create unit tests or attempt to run test suites/harnesses. Do not invoke NPM, Node.js, other package managers or runtimes, or linters; do not install them or check whether they are available. Do not build or compile anything. No PHP runtime, application database, or applicable build tools are available here. Use code review only for local verification; note that end-to-end testing remains for staging.

Asset editing rules: If CSS changes are needed, edit only the appropriate non-minified `.css` file; minified assets are disabled. Do not read or edit SCSS files requiring compilation. If JavaScript changes are needed, edit only the appropriate non-minified `.js` file; minified assets are disabled. Do not edit minified assets.

## Independent review and completion

After implementation and validation, perform a separate, independent review of the complete diff, checking serialized `DTSTART`/`DTEND`, timezone/DST behavior, attendee properties, alarm triggers, and preservation of target ICS fields. If the review finds any problem, report the findings in chat and wait for instructions; do not fix further or commit. If the review finds no problems, stage only this task's changes and commit them to `feature/24-ics-content-and-reminders` using the configured Git identity and a conventional commit message. Do not push unless asked.
