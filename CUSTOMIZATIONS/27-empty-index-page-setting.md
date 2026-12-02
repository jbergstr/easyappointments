# Issue: Generate URLs without `index.php`

## Goal

Port the source URL configuration that removes `index.php` from generated application URLs.

## Target file

- `application/config/config.php`

## Required behavior

- Set `$config['index_page']` to the empty string, preserving the existing `base_url`, URI protocol, and other configuration.
- Do not add or rewrite `.htaccess`, proxy, or web-server rewrite rules as part of this change. The deployment must already route rewritten requests to the application front controller.
- Do not modify the legacy `Appointments` route behavior or API endpoints.

## Acceptance criteria

- Generated booking/backend/API links omit `/index.php/` on a deployment with working rewrite rules.
- Direct route loading and assets work both at the site root and, where supported, in a configured subdirectory.
- If rewrite rules are unavailable, the implementation documents the deployment prerequisite rather than hiding route failures.
