---
title: Notifications README (Platform Services)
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
  - https://docs.openg2p.org/platform/platform-services/notifications
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/notifications/README.md` — the top-level overview of the OpenG2P notifications subsystem.

## Summary

OpenG2P's notification system comprises three parts: a **Connector** library that product services use to emit business events, a **Notification Provider** (default: self-hosted Novu) that runs notification workflows with channel orchestration (email, SMS) and an in-app inbox, and a **Client** library that UI components use to display the in-app inbox. Both the Connector and Client live in the [`OpenG2P/notifications`](https://github.com/OpenG2P/notifications) GitHub repository. The Connector maps event keys to Novu workflow IDs and calls `send` or `send_bulk`; failed sends are logged and swallowed so that the originating business operation (change request, intake submission, export, approval) still succeeds. An allow-list environment variable `NOTIFICATION_WORKFLOWS` gates which events are forwarded, and `NOTIFICATION_ENABLED=false` disables all sends.

## Key claims

- Product services (Registry Staff API / Celery, AWE API) emit business events to the Connector; the Connector forwards them to the Notification Provider.
- The Connector and Client libraries are independent — they do not import each other.
- Replacing the notification provider does not require changes to Registry or AWE call sites, nor to the `Inbox` UI component.
- Novu is the built-in, self-hosted notification provider; install, workflow seeding, and email/SMS channel notes are documented separately.
- `NOTIFICATION_WORKFLOWS` is an allow-list: an event key absent from the map is never sent; an empty map sends nothing.
- `NOTIFICATION_ENABLED=false` skips every send even when workflows are listed.
- Send failures are logged and swallowed — the upstream business operation always succeeds regardless.
- The Client library lists the inbox and opens a live socket; it does not send notifications.

## Terminology introduced

- **Connector** — the [`connector/`](https://github.com/OpenG2P/notifications/tree/develop/connector) library in [`OpenG2P/notifications`](https://github.com/OpenG2P/notifications); used by a service to send a notification by mapping event keys to provider workflow IDs.
- **Client** — the [`client/`](https://github.com/OpenG2P/notifications/tree/develop/client) library (`@openg2p/notification`) in the same repository; used by a UI to show the in-app inbox and open a live socket.
- **Notification Provider** — the component that runs notification workflows, handles channel orchestration (email, SMS), retries, and maintains in-app inbox state. Novu is the default.
- **Novu** — the default self-hosted notification provider for OpenG2P.
- **NOTIFICATION_WORKFLOWS** — environment variable that serves as the allow-list mapping event keys to provider workflow IDs.
- **NOTIFICATION_ENABLED** — environment variable flag; when `false`, all notification sends are skipped.
- **Business events** — the trigger signals that product services emit when something meaningful happens (e.g., a change request is submitted, an export completes).

## Cross-references

- Registry Staff API / Celery (product service that emits business events)
- AWE API (product service that emits business events)
- OpenG2P/notifications repository (GitHub — hosts both Connector and Client libraries)
- Novu (self-hosted notification provider)
- Helm deployment for Registry and AWE (notification Helm wiring)
- OpenG2P User Interfaces (consumers of the Client inbox component)

## Notes for synthesis

- The architecture is deliberately decoupled: swapping the notification provider is scoped to the Connector and Client configuration, not to any product service. This design decision (provider-agnostic) is worth surfacing in an entity page for the notifications subsystem.
- The "swallow failures" behaviour is an explicit product decision — notification failure must never break a business transaction. This is a cross-cutting reliability pattern worth noting.
- Sub-pages referenced but not ingested here: `connector.md`, `client.md`, `notification-provider/novu.md`, `integrating.md`, `implementing.md`, `deployment.md`, `workflows-and-payloads.md`, `architecture.md`. Full synthesis of the notifications entity should await ingestion of these pages.
- The Mermaid diagram in the source is authoritative for the data-flow topology; the entity page should characterise this flow rather than reproduce the diagram.
