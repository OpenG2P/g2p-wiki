---
title: Notifications Connector — openg2p-notification library
type: source
slug: source-gitbook-platform-platform-services-notifications-connector
sources:
  - gitbook/platform/platform-services/notifications/connector.md
related: []
tags:
  - notifications
  - python
  - library
  - registry
  - awe
  - novu
  - provider
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 47c726e430b3e031e07fd3c65993429bec4d9bf84cc159bdb71763bff2f272d6
source_urls:
  - https://docs.openg2p.org/platform/platform-services/notifications/connector
---
## Origin

GitBook page at `gitbook/platform/platform-services/notifications/connector.md`, documenting the `openg2p-notification` Python library that Registry and AWE import to send notifications.

## Summary

`openg2p-notification` is an in-process Python library (not an HTTP service) that Registry and Automatic Workflow Engine (AWE) import directly to dispatch notifications. It exposes a provider-neutral `send` / `send_bulk` API; the actual provider (default: Novu) is loaded dynamically via `NOTIFICATION_PROVIDER` and registered through `NotificationFactory`. All six environment variables use the `NOTIFICATION_` prefix, and the most important runtime gate is `NOTIFICATION_WORKFLOWS` — a JSON map of dotted event keys to provider workflow ids; events absent from the map are silently skipped. A failed or skipped send returns `SUCCESS/skipped` and must never fail the host business request. The library also supports custom providers: implement `NotificationInterface`, register under a short name, and set the env var — no host-app code changes required.

## Key claims

- The package is a library imported in-process; it is not an HTTP service and does not own the notification inbox (session, list, mark-read live in the client component).
- `NotificationFactory.get_notifier()` builds the provider lazily on first use; calling `NotificationInitializer()` at startup is optional.
- If the import fails, Registry and AWE skip every send silently — a missing package does not fail the business request.
- `NOTIFICATION_WORKFLOWS` is a JSON map; a missing key, blank value, or empty map means that event is never sent.
- `send_bulk` is capped at 100 items; a larger list raises `ValueError` and callers must split.
- A skipped send (disabled or event not mapped) returns `SUCCESS` with response `skipped`; an empty API key or missing `recipient_id` / `workflow_id` raises `ValueError`.
- Custom providers register with `NotificationFactory.register(name, cls)` before the first `get_notifier()` call; the factory then imports `openg2p_notification.providers.<name>` on demand.
- Providers must respect the skip rules (`NOTIFICATION_ENABLED=false`, unmapped event) or the allow-list contract is broken for host apps.
- `NOTIFICATION_STAFF_PORTAL_BASE_URL` is not a connector setting — Registry and AWE read it themselves and inject it into the payload.
- A Helm change of `global.notificationProvider` is sufficient to switch providers after the image contains the new module.

## Terminology introduced

- **NotificationFactory** — the registry/factory class that loads and caches the active provider.
- **NotificationInterface** — the abstract base class any custom provider must implement (`send`, `send_bulk`).
- **Recipient** — provider-neutral dataclass carrying `recipient_id` (required) plus optional email, phone, and name.
- **NotificationRequest** — dataclass used in `send_bulk` calls, grouping event, entity_id, recipient, and payload.
- **`NOTIFICATION_WORKFLOWS`** — the allow-list env var mapping dotted event keys to provider workflow ids.
- **`registrant_id(internal_record_id)`** — utility that formats `person:{internal_record_id}` as the canonical recipient id.
- **`workflow_enabled(event)`** — helper that returns `False` when notifications are off or the event is not mapped; intended as a cheap pre-check before expensive payload work.
- **`ids(event, entity_id, nid=None)`** — returns `(workflow_id, notification_id)` tuple; `workflow_id` is `None` for unmapped events.

## Cross-references

- Registry (OpenG2P Social Registry) — imports the connector and calls `send` / `send_bulk`.
- AWE (Automatic Workflow Engine) — imports the connector; `collect()` calls `workflow_enabled` before payload work; splits bulk lists before `send_bulk`.
- Novu — the default notification provider; connector docs defer workflow ids, trigger body shape, and dashboard details to the Novu sub-page.
- Notifications client component — owns session, list, and mark-read (inbox) functionality; explicitly out of scope for the connector.
- Notifications deployment page — covers `NOTIFICATION_STAFF_PORTAL_BASE_URL` and Helm configuration.

## Notes for synthesis

- The connector's skip-on-import-failure behaviour is a deliberate resilience contract; entity pages for Registry and AWE should note this.
- The `send_bulk` 100-item cap is a hard limit; AWE is explicitly called out as splitting lists — worth capturing in any AWE entity page.
- The `NotificationFactory` provider-swap mechanism is designed so that neither Registry nor AWE ever reference a provider class directly, making the swap purely operational (env var + image).
- The source does not describe the full catalog of event keys — it states that catalog lives in the host app. This is a gap worth tracking if a synthesised entity page needs to enumerate supported events.

## Links in the source

- [openg2p-notification](https://github.com/OpenG2P/notifications/tree/develop/connector)
- [config.py](https://github.com/OpenG2P/notifications/blob/develop/connector/src/openg2p_notification/config.py)
- [interface.py](https://github.com/OpenG2P/notifications/blob/develop/connector/src/openg2p_notification/core/interface.py)
- [NotificationFactory](https://github.com/OpenG2P/notifications/blob/develop/connector/src/openg2p_notification/core/factory.py)
