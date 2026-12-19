---
title: Notifications Architecture — Hops and Identity Rules
type: source
slug: source-gitbook-platform-platform-services-notifications-architecture
sources:
  - gitbook/platform/platform-services/notifications/architecture.md
related: []
tags:
  - notifications
  - architecture
  - novu
  - connector
  - identity
  - registry
  - awe
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 523f8446e62fd5d9d76094cfffaadebba46d6d02f5e59588f124510c7676a1bd
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/notifications/architecture
---
## Origin

GitBook page at `gitbook/platform/platform-services/notifications/architecture.md`, part of the Platform Services / Notifications section.

## Summary

This source documents the hop-and-identity architecture for the OpenG2P notification system. Three layers separate responsibility: product services (Registry, AWE, others) emit business events; the OpenG2P Notification Connector translates them into notification provider triggers; and the notification provider (default: Novu) owns channel orchestration, templates, retry logic, and the in-app inbox. The client package only reads the inbox — it never sends. Both Registry and AWE follow an explicit send-after-commit pattern so that a failed notification never rolls back a business change. Identity rules are precise: staff use their Keycloak `preferred_username` as the subscriber id; registrants use a `person:{internal_record_id}` string derived by `registrant_id()`. Email addresses must not be used as subscriber ids.

## Key claims

- The four-hop flow is: Product service → Connector → Notification Provider → Client; the client reads the inbox and never triggers sends.
- Novu is the default notification provider; the architecture is explicitly provider-agnostic — swapping providers changes only the connector implementation and client adapter, not Registry or AWE call sites.
- Sends happen after database commit; a failed send is logged but does not roll back the business change.
- AWE collects notification intents inside the transaction with `collect()`, sends them via `flush()` after commit, and drops them via `discard()` on rollback — `collect()` does not call the provider.
- Registry notification helpers run after `session.commit()`.
- Staff subscriber id is Keycloak `preferred_username`; AWE looks up email and name from Keycloak at flush time, and a missing profile still sends (the in-app step can land without an email address).
- Registrant subscriber id is `person:{internal_record_id}` from `registrant_id()`; a registrant with no email and no phone is silently skipped.
- Channel selection (email, SMS, in-app inbox) is determined by the notification provider's workflow configuration, not by any `channel=` argument at the Python call site.
- The connector does not retry; the notification provider retries its own channel steps after accepting the trigger.
- Silent-skip conditions (checked in order): package not installed, `NOTIFICATION_ENABLED` false, event key missing from `NOTIFICATION_WORKFLOWS`, registrant has no contact, export row has no `requested_by`, AWE event not in notify map, AWE requester equals `source_service`, AWE webhook already applied.
- Registry export notifications go to `requested_by` (a staff username) and do not call `resolve_contact`; change-request and intake-form events go to the registrant.

## Terminology introduced

- **Connector** — OpenG2P component that sits between product services and the notification provider; translates business events into provider trigger calls using a secret API key.
- **Notification provider** — External service (default: Novu) that owns channel orchestration, workflow templates, retry logic, and in-app inbox state.
- **Client** — OpenG2P client package mounted by staff UIs to consume the in-app inbox via REST and WebSocket; never sends.
- **Subscriber id** — Stable per-person identifier the notification provider uses to route to an inbox. Staff: Keycloak `preferred_username`. Registrant: `person:{internal_record_id}`.
- **`NOTIFICATION_WORKFLOWS`** — Deployment allow-list mapping event keys to notification provider workflow ids; a missing or blank entry causes the connector to return `skipped`.
- **`flush()` / `discard()`** — AWE notification service methods that commit or drop collected intents after a transaction resolves.
- **`registrant_id()`** — Registry domain function that produces the `person:{internal_record_id}` subscriber id string for a registrant.
- **send-after-commit** — Pattern where the notification trigger is issued only after the database transaction commits, so a notification failure cannot roll back business state.

## Cross-references

- Registry (OpenG2P Registry module — emits business events, runs notification helpers post-commit)
- AWE / Approval Workflow Engine (collects and flushes notification intents around transactions)
- Novu (default notification provider; detailed install in companion page `notification-provider/novu.md`)
- Keycloak (identity provider used by AWE to resolve staff email and display name at flush time)
- OpenG2P Notification Connector (companion page `connector.md`)
- OpenG2P Client Package (companion page `client.md`)
- Staff Portal UI (mounts the client to expose the in-app inbox)

## Notes for synthesis

- The provider-swap contract is an explicit architectural guarantee: Registry and AWE call sites are insulated from provider changes. This is worth capturing as a design rationale in any entity page for the notification subsystem.
- The AWE collect/flush/discard mechanism and the Registry post-commit pattern are non-obvious; both encode the same invariant (business change must not be undone by notification failure) but through different APIs. An entity page should surface this shared rationale.
- The subscriber id asymmetry (Keycloak username for staff vs `person:{internal_record_id}` for registrants) is an operational rule that implementers frequently get wrong; it should be prominently noted in any entity or concept page covering notifications.
- Companion pages referenced but not yet ingested: `connector.md`, `client.md`, `implementing.md`, `notification-provider/novu.md` — each likely warrants its own source page.
- The silent-skip table is comprehensive and operationally important; it should be preserved or pointed to in any entity page rather than summarised away.
