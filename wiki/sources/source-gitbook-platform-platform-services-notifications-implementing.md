---
title: 'Notifications: Implementing a Send'
type: source
slug: source-gitbook-platform-platform-services-notifications-implementing
sources:
  - gitbook/platform/platform-services/notifications/implementing.md
related: []
tags:
  - notifications
  - platform-services
  - registry
  - awe
  - integration-pattern
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 7e237983c8d3234eddeafc68ca1f3af6246c47d9e5ebc84dad50b5259eb4a46e
source_urls:
  - https://docs.openg2p.org/platform/platform-services/notifications/implementing
---
## Origin

GitBook page at `gitbook/platform/platform-services/notifications/implementing.md`, part of the OpenG2P platform services documentation for the notifications subsystem.

## Summary

This page documents the developer contract for sending notifications from product services (Registry, AWE, or any new service) via the shared notification connector. The core rule is commit-first, then notify — a rolled-back transaction must never trigger a notification. Services must register event keys in `NOTIFICATION_WORKFLOWS`; unregistered keys are silently skipped. The page describes two reference implementations: the Registry `NotificationHelper` pattern (builds payload, resolves recipient, sends after commit per business method) and the AWE collect/flush/discard pattern (stashes intents inside the transaction, dispatches after commit via `send_bulk`, discards on rollback). It also documents how to add a new event end-to-end, including provider-side workflow registration.

## Key claims

- The connector is the only send API; services must not select a channel — they pass an event key and a `Recipient`.
- An event key absent from `NOTIFICATION_WORKFLOWS` is skipped; removing a key from the map disables the event without a code change.
- Required call arguments are `event`, `entity_id`, `payload`, and a `Recipient`; channel selection is not caller-controlled.
- Async services must wrap `send` or `send_bulk` in `asyncio.to_thread`.
- Failures must be logged but must not fail the business request; if `openg2p_notification` cannot be imported, the send is skipped entirely.
- `send_bulk` must be called with 100 events or fewer; callers must split larger lists.
- Staff `recipient_id` is the Keycloak `preferred_username`; registrant `recipient_id` is `registrant_id(internal_record_id)`, which returns `person:{id}`.
- `notification_id` defaults to `{event}:{entity_id}`; callers pass a custom value when one entity must generate more than one notification per recipient.
- Registry uses `{event}:{entity_id}:{recipient_id}`; AWE uses `{event}:{request_id}:{ref}:{recipient_id}`.
- Registry's `dispatch_notification_registrant` returns without sending when the registrant contact is missing or `has_channel()` is false (no email, no phone).
- AWE's `collect()` stashes send intents on `session.info` inside the transaction (no HTTP, never raises); `flush()` performs Keycloak lookups and calls `send_bulk` after commit; `discard()` drops intents on rollback.
- AWE's `collect()` ignores `request_created`, `stage_skipped`, plain `stage_completed`, and observer events, and returns immediately when the event key is not in `NOTIFICATION_WORKFLOWS`.
- On the default notification provider (Novu), the workflow ID is the dotted event key with `.` and `_` replaced by `-`.

## Terminology introduced

- **NotificationFactory** — Python factory that returns the active notifier instance via `get_notifier()`.
- **Recipient** — data class carrying `recipient_id`, `recipient_email`, `recipient_phone`, and `recipient_name`.
- **registrant_id(internal_record_id)** — helper function that returns a `person:{id}` string for use as a registrant's `recipient_id`.
- **NOTIFICATION_WORKFLOWS** — deployment-level map of allowed event keys; keys absent from this map are skipped at send time.
- **notification_id** — deduplication / correlation key for a notification event; defaults to `{event}:{entity_id}`.
- **NotificationHelper** — Registry-specific helper class that encapsulates payload construction, recipient resolution, and post-commit dispatch.
- **collect() / flush() / discard()** — AWE's three-phase notification lifecycle functions that decouple intent capture (inside transaction) from HTTP dispatch (after commit).
- **has_channel()** — predicate on the domain service that returns true when the registrant has at least one reachable contact channel (email or phone).
- **send_bulk** — batch send method; capped at 100 events per call.

## Cross-references

- Notification connector (the send API surface described here wraps it)
- Notification provider Novu (workflow registration, channel and copy configuration)
- Workflows and payloads page (lists events Registry and AWE already send)
- OpenG2P Registry (uses NotificationHelper pattern; `NotificationHelper` lives in `openg2p-registry-core`)
- AWE — Automated Workflow Engine (uses collect/flush/discard pattern; implementation at [`awe/src/awe/services/notification.py`](https://github.com/OpenG2P/awe/blob/develop/src/awe/services/notification.py))
- Keycloak (used by AWE's `flush()` to resolve usernames to contact details)

## Notes for synthesis

- The page references a `connector.md` sibling page and a `workflows-and-payloads.md` sibling page that should also be ingested to fully cover the notifications subsystem.
- The AWE `collect()` function ignores several specific engine event types by name; the rationale given is that `request_created` is superseded by a following `stage_started`, but the rationale for ignoring `stage_skipped` and plain `stage_completed` is not stated — this is a gap.
- The page provides GitHub source links for both Registry's NotificationHelper and AWE's notification service, which are authoritative for the implementation details.

## Links in the source

- [NotificationHelper](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/helpers/notification.py)
