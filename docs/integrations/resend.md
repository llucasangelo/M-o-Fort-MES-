# Resend integration (prepared, not V1)

## Purpose

Transactional email: order notifications, digest reports. (No password reset or invite emails: single tenant, admin-managed users.)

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

1. Optional: order ready for packaging / shipping notification.
2. Optional: periodic digest to managers.

## Local dev

- Stub adapter logs to console.
- Optional Resend test mode API key in preview environments.
