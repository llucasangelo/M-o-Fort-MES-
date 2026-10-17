# Resend integration (prepared, not V1)

## Purpose

Transactional email: welcome, verify email (if added), password reset, order notifications, digest reports.

## V1 status

- **Not required for V1 launch.**
- Architecture reserves an **email port** (interface) so the app never imports Resend directly from domain logic.

## Planned adapter

| Concern | Approach |
|---------|----------|
| SDK | Official Resend Node SDK |
| Config | `RESEND_API_KEY`, `EMAIL_FROM` env vars |
| Templates | React Email or static HTML templates in repo |
| Failure | Log + platform event `email.send_failed`; no silent drops |

## Events

- `email.queued`, `email.sent`, `email.failed` with `message_id` and template name in payload (no body content with secrets).

## Flows when enabled

1. Password reset link.
2. Invite user to organization (post-V1).
3. Optional: step assignment notification.

## Local dev

- Stub adapter logs to console.
- Optional Resend test mode API key in preview environments.
