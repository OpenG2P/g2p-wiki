---
title: Notifications — Platform Services README
type: source
slug: source-gitbook-platform-platform-services-notifications-readme
sources:
  - gitbook/platform/platform-services/notifications/README.md
related: []
tags:
  - notifications
  - platform-services
  - novu
  - connector
  - client
  - in-app-inbox
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: cda2249a85f4b00bc24c289e7b9c44ea1914a1b8ded11230a66aea706ca62031
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/notifications'
---
## Origin

GitBook page at `gitbook/platform/platform-services/notifications/README.md` — the top-level README for the OpenG2P Notifications platform service.

## Summary

OpenG2P sends notifications through a three-piece architecture: product services (Registry, AWE) emit business events, the Connector library translates those events into notification provider workflow calls, and the Notification Provider (default: self-hosted Novu) handles workflow execution, channel orchestration, retries, and in-app inbox state. A fourth piece, the Client library, allows OpenG2P UIs to subscribe to inbox state via a live socket. Both the Connector and the Client live in the `OpenG2P/notifications` repository. The Connector and Client are intentionally decoupled — they do not import each other, so the notification provider can be swapped without touching Registry or AWE call sites or the UI's Inbox component. A send failure is logged and swallowed; the upstream business operation (change request, intake submission, export, approval) always succeeds regardless.

## Key claims

- Product services decide that something happened, who should hear about it, and which payload fields to send; the Connector maps the event key to a workflow id and calls `send` or `send_bulk`.
- `NOTIFICATION_WORKFLOWS` is the allow-list: an event key absent from that map is silently not sent; an empty map sends nothing.
- `NOTIFICATION_ENABLED=false` disables every send regardless of the workflow map.
- Failed sends are logged and swallowed — they do not roll back or fail the triggering business operation.
- The Connector and Client do not import each other; replacing the notification provider requires no change to Registry/AWE call sites or the `Inbox` UI component.
- Novu is the built-in notification provider; its install, workflow seeding, and email/SMS channel notes are documented separately.

## Terminology introduced

- **Connector** — the `connector/` library in `OpenG2P/notifications`; used by a product service to fire a notification event.
- **Client** (`@openg2p/notification`) — the `client/` library in the same repo; used by a UI to display the in-app inbox and open a live socket.
- **Notification Provider** — the backend that runs notification workflows, channel orchestration, retries, and inbox state; Novu is the default.
- **Novu** — the self-hosted default notification provider.
- **`NOTIFICATION_WORKFLOWS`** — allow-list env var mapping event keys to provider workflow ids.
- **`NOTIFICATION_ENABLED`** — boolean env flag; `false` disables all sends.

## Cross-references

- Registry Staff API (product service emitting business events)
- AWE API (product service emitting business events)
- OpenG2P/notifications repository (GitHub)
- Novu (self-hosted notification provider)
- OpenG2P User Interfaces (consumers of the Client library / Inbox component)

## Notes for synthesis

The fire-and-forget failure model (swallowed errors) is an explicit design decision worth capturing in any entity page for the Notifications service. The allow-list semantics of `NOTIFICATION_WORKFLOWS` are operationally significant — misconfiguration silently suppresses notifications rather than erroring. The Connector/Client decoupling is a stated architectural goal enabling provider substitution.
