# Issue: Enable SMTP transport for application email

## Goal

Switch the target CodeIgniter email transport from `mail` to SMTP, while using the destination installation's mail-server settings rather than copying the old site's endpoint or credentials.

## Target file

- `application/config/email.php`
- Deployment-specific configuration mechanism used for SMTP host, port, authentication, and encryption

## Required behavior

1. Set the email protocol to SMTP and provide the destination installation's verified SMTP host and port.
2. Before implementation, confirm the destination host, port, TLS/SSL mode, authentication requirements, sender identity, and secret-delivery mechanism with the operator. These values cannot safely be inferred from the 1.4.3 source working copy.
3. Do not copy SMTP credentials or assume the old installation's mail host is valid. Do not commit passwords, tokens, or other secrets to the repository. Follow the target deployment's configuration convention for sensitive values.
4. Preserve existing email charset, content type, wrapping, sender configuration, and error reporting unless SMTP requires a specific, documented adjustment.
5. Keep target per-recipient exception handling and logging; a failed SMTP connection must be reported through the repository's normal logging/error path, not converted into a successful send.

## Acceptance criteria

- A test email is delivered through the confirmed destination SMTP service using the intended sender identity.
- Invalid credentials, TLS failures, and unreachable hosts produce an explicit logged failure and do not report success.
- No secret appears in tracked files, the changelog, or these specifications.
- All existing notification message formats and recipients continue to work.
