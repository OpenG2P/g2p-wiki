---
title: Integrating a New Service with OpenG2P Notifications
type: source
slug: source-gitbook-platform-platform-services-notifications-integrating
sources:
  - gitbook/platform/platform-services/notifications/integrating.md
related: []
tags:
  - notifications
  - integration
  - backend
  - frontend
  - novu
  - subscriber
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: efbc13e9763e820ff91a3d65c8f2dd10c48698bf3ea5d5546163b18dc7cb3cfa
source_urls:
  - https://docs.openg2p.org/platform/platform-services/notifications/integrating
---
## Origin

GitBook page at `gitbook/platform/platform-services/notifications/integrating.md` — developer guide for wiring a new OpenG2P application into the notifications system using the [`connector/`](https://github.com/OpenG2P/notifications/tree/develop/connector) (backend) and [`client/`](https://github.com/OpenG2P/notifications/tree/develop/client) (UI) libraries from the OpenG2P/notifications repository.

## Summary

This document is a step-by-step integration guide for adding notification support to a new OpenG2P service. It covers both sides of the integration: the Python `openg2p-notification` connector package that sends events from backend business logic, and the React `client` package that renders an inbox bell in the UI. The two sides share a subscriber id scheme — staff use Keycloak `preferred_username`, registrants use `person:{internal_record_id}` — and must agree on that id for the inbox to populate. Backend sends are fire-and-forget (errors are logged but do not fail the business request), and must happen after the transaction commits to avoid notifying on rolled-back changes. The UI server computes an HMAC-SHA256 subscriber hash server-side from a secret key to prevent inbox spoofing; the secret never reaches the browser.

## Key claims

- Both the backend connector and the UI client live in the [`OpenG2P/notifications`](https://github.com/OpenG2P/notifications) repository ([`connector/`](https://github.com/OpenG2P/notifications/tree/develop/connector) and [`client/`](https://github.com/OpenG2P/notifications/tree/develop/client) subdirectories) and do not import each other.
- Subscriber id rules: staff → `preferred_username` from the Keycloak access token; registrant → `person:{internal_record_id}`. Mismatch between backend and UI causes silent send success with empty bell.
- The connector is installed via `pip install openg2p-notification`; the client via a tarball URL from the GitHub repository.
- Event keys must be dotted lowercase (e.g. `grievance.assigned`). Workflow ids on the provider must use hyphens, not dots or underscores.
- The environment variable `NOTIFICATION_WORKFLOWS` maps event keys to notification provider workflow ids; an event not listed in this map is silently skipped.
- Sends must happen after `session.commit()` — a rolled-back change must not trigger a notification.
- `NOTIFICATION_SECRET_KEY` is server-only; it is used to produce `HMAC-SHA256(subscriberId)` as `subscriberHash`. Sending it to the browser allows inbox spoofing.
- The browser talks directly to the notification provider for list and WebSocket; the UI server does not proxy those calls.
- `NOTIFICATION_PROVIDER_API_KEY` and `NOTIFICATION_SECRET_KEY` are distinct secrets and must not be swapped.
- In-cluster notification provider URLs (e.g. `http://commons-novu-api:3000`) must not be passed as `backendUrl` to the client; a public `https://` host is required.
- If the connector package may be absent in some images, callers should wrap the import in a `try/except ImportError` and skip the send, as Registry and AWE do.

## Terminology introduced

- **subscriber id** — the stable identifier shared between the backend send call and the UI `Inbox` component; determines whose inbox receives the notification.
- **`NOTIFICATION_WORKFLOWS`** — JSON environment variable mapping dotted event keys to provider workflow ids; controls which events are actually dispatched.
- **`subscriberHash`** — HMAC-SHA256 hex digest of the subscriber id, computed server-side, passed to `Inbox` to authenticate the subscriber.
- **`Recipient`** — Python dataclass from `openg2p_notification` carrying `recipient_id` (the subscriber id) and `recipient_email`.
- **`send_bulk`** — connector method for notifying many recipients from a single call, as opposed to the single-recipient `send`.

## Cross-references

- Novu notification provider (setup, workflow creation, secrets)
- OpenG2P notifications repository ([`connector/`](https://github.com/OpenG2P/notifications/tree/develop/connector) and [`client/`](https://github.com/OpenG2P/notifications/tree/develop/client) packages)
- OpenG2P Registry platform staff UI (`getNotificationHmac`, `NotificationInbox` components)
- AWE (Adaptive Workflow Engine) — cited as an existing adopter of the same send pattern
- Keycloak — source of `preferred_username` used as the staff subscriber id
- Grievance module — used as the worked example throughout (event key `grievance.assigned`)

## Notes for synthesis

- The document cross-links heavily to sibling pages (`connector.md`, `client.md`, `architecture.md`, `notification-provider/novu.md`, `workflows-and-payloads.md`, `deployment.md`) that should be ingested to fully cover the notifications subsystem.
- The common-mistakes table is unusually complete and actionable; entity synthesis for a notifications entity should capture the subscriber-id mismatch and secret-leakage failure modes explicitly.
- No version pins are given for either package; the client tarball URL targets the `develop` branch, which is a moving target — worth flagging as a gap.

## Links in the source

- [getNotificationHmac](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/src/app/api/_lib/notification-hmac.ts)
- [NotificationInbox](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/src/components/layout/NotificationInbox.tsx)
