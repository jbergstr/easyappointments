# Prompt: Implement `CUSTOMIZATIONS/28-enable-smtp-transport.md`

Read the referenced specification in full and treat it as the scope for this task.

Reference: The EA 1.4.3 working copy is at `C:\Users\jbergstr\Documents\Dev\ea143`. Consult its code or other files as useful historical context; the specification and current 1.6.1 code define the target behavior, so do not copy old code wholesale.

## Before making changes

1. Review the specification's quality against the current repository. SMTP host, port, TLS mode, authentication, sender identity, and secret-delivery requirements are deployment-specific. If the verified destination settings or safe configuration path are not available, ask for them in chat and stop before creating a branch or editing files.
2. Inspect the current 1.6.1 email configuration and determine whether SMTP is still needed or already configured. Do not assume the old 1.4.3 mail host is valid. If the task is already satisfied or obsolete, report evidence and stop without creating a branch.
3. Check the worktree and branch state. Preserve unrelated changes. If they could be affected, or if `feature/28-enable-smtp-transport` already exists, stop and ask before proceeding.
4. Once the settings are confirmed and the gates above pass, create and check out a new branch named exactly `feature/28-enable-smtp-transport`, based on the current intended branch.

## Implement

Enable SMTP only with the confirmed destination settings. Do not copy secrets or assume the old server details; preserve existing message formats, sender behavior, and per-recipient error handling. Update configuration documentation and perform available non-test source/configuration checks; update `CHANGELOG.md` under `[Unreleased]` if appropriate.

Do not create unit tests or attempt to run test harnesses or test suites. This workstation has no PHP runtime or application database. Limit local verification to available non-test checks (such as source review, static analysis, linting, or asset builds where applicable), and state that end-to-end behavior still needs validation in a staging environment.

## Independent review and completion

After implementation and validation, perform a separate, independent review of the complete diff, checking configuration safety, absence of committed secrets, transport errors, and notification regressions. If the review finds any problem, report the findings in chat and wait for instructions; do not fix further or commit. If the review finds no problems, stage only this task's changes and commit them to `feature/28-enable-smtp-transport` using the configured Git identity and a conventional commit message. Do not push unless asked.
