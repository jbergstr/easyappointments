# Issue: Suppress PHP error display in development

## Goal

Keep full PHP error reporting for diagnosis but stop rendering raw errors into development HTTP responses, matching the source `index.php` customization.

## Target file

- Root `index.php`

## Required behavior

- Keep `error_reporting(E_ALL)` (or the target equivalent) enabled.
- In the development environment branch, set `display_errors` to `0` before application output.
- Keep error logging enabled and preserve the target production configuration. Do not swallow exceptions or change application error pages/status codes.

## Acceptance criteria

- In development, PHP errors are written to the configured log but are not emitted as raw response content.
- The target's normal error handler, HTTP status, and production error-display behavior remain unchanged.
