---
title: Notification Architecture
type: source
slug: >-
  source-gitbook-platform-platform-services-notification-notification-architecture
sources:
  - gitbook/platform/platform-services/notification/notification-architecture.md
related: []
tags:
  - notification
  - architecture
  - platform-services
  - novu
  - in-app-inbox
  - websocket
  - abstraction
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 3ad1afb9eb0ed3482f457f7f52274bb72ab1cb094986b248f58a6dec71d12a19
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/notification/notification-architecture
---
## Origin

GitBook page at `gitbook/platform/platform-services/notification/notification-architecture.md`, part of the OpenG2P platform-services documentation.

## Summary

This document describes the intended notification architecture for OpenG2P, positioning a pluggable **Notification Provider** as a dedicated orchestration and infrastructure layer so individual applications (Registry, PBMS, Agent) only need to emit business events. OpenG2P connects to the provider through a stable abstraction layer — `openg2p-notification-connector` on the backend and an `@openg2p/notification` package on the frontend — so the underlying provider can be swapped without changing application or UI code. The document compares available providers on self-hosting capability (Novu is the only one with a mature open-source self-hosted option) and presents two alternative architectures for the In-App Inbox: Option A where the OpenG2P backend proxies the WebSocket connection and owns inbox state, and Option B where the provider's frontend SDK connects directly to the provider while the frontend uses the OpenG2P abstraction package. Both options preserve the core boundary that applications never call any provider API directly.

## Key claims

- Without a dedicated notification provider, each OpenG2P app would need to independently implement templates, workflows, multi-channel orchestration, retry/failure handling, scheduling, preferences, inbox management, and delivery tracking.
- Among mainstream managed-feature-set providers compared (Novu, Knock, Courier, SuprSend, Engagespot, OneSignal, MagicBell), **Novu is the only one with a genuine free/open-source self-hosted distribution** as of the time of writing.
- All other listed providers are SaaS-only, requiring notification data to flow to third-party infrastructure.
- The abstraction must exist at both the backend layer (event-driven `notification_service.send(event=..., subscriber_id=..., payload=...)`) and the frontend layer (`@openg2p/notification` package, not provider-specific SDKs).
- **Option A (Backend-owned Inbox):** OpenG2P backend owns the WebSocket connection and inbox state; two WebSocket hops (frontend↔backend, backend↔provider); higher backend engineering effort; full centralized audit/access control; replacing the provider only requires a backend adapter swap, frontend contract is untouched.
- **Option B (Frontend SDK-based Inbox):** Provider's frontend SDK owns the WebSocket connection directly; one WebSocket hop; lower backend engineering effort; replacing the provider also requires a new frontend adapter; with a SaaS-only provider, inbox state and traffic go to a third party.
- OpenG2P defines its own notification model (`OpenG2PNotification` interface with `id`, `type`, `title`, `body`, `data`, `createdAt`, `read`); provider-specific models are translated via adapters.
- Both options and all provider choices preserve the core principle: OpenG2P applications define WHAT happened; the connector provides the stable backend integration; the provider determines HOW, WHEN, and through which channel; the frontend package provides the stable UI abstraction.
- Provider comparison is explicitly noted as **point-in-time** — capabilities, licensing, and self-hosting support should be re-verified before a final procurement or architecture decision.

## Terminology introduced

- **Notification Provider** — the pluggable orchestration and infrastructure layer that handles workflows, templates, multi-channel delivery, preferences, scheduling, retry, inbox state, and delivery tracking on behalf of OpenG2P applications.
- **openg2p-notification-connector** — the OpenG2P backend service that exposes a stable notification API to applications and adapts it to the underlying provider.
- **@openg2p/notification** — the OpenG2P-owned frontend package that wraps provider-specific SDK(s), exposing a stable UI abstraction (components like `NotificationInbox`, `NotificationBell`, and the `OpenG2PNotification` model).
- **Option A (Backend-owned Inbox)** — In-App Inbox architecture where the OpenG2P backend proxies the realtime WebSocket connection and owns inbox state; two WebSocket connections in the chain.
- **Option B (Frontend SDK-based Inbox)** — In-App Inbox architecture where the provider's frontend SDK connects directly to the provider; one WebSocket connection; the OpenG2P frontend notification package wraps the SDK.
- **Notification Provider Adapter** — the adapter layer (both backend and frontend) that translates between the OpenG2P notification contract and a specific provider's API/SDK.
- **OpenG2PNotification** — the canonical frontend notification model interface (`id`, `type`, `title`, `body`, `data`, `createdAt`, `read`) that the UI depends on instead of provider-specific types.

## Cross-references

- Registry, PBMS, Agent — identified as the primary OpenG2P applications that generate business events and consume the notification connector
- Novu — open-source self-hostable notification provider; recommended default when self-hosting is a hard requirement
- Knock, Courier, SuprSend, Engagespot, OneSignal, MagicBell — SaaS-only notification providers compared in the document
- OpenG2P Notification Connector (`openg2p-notification-connector`) — the backend integration component
- OpenG2P platform-services — the broader service layer this notification architecture belongs to

## Notes for synthesis

- The document is an **architectural proposal/design**, not a record of an implemented state. Whether `openg2p-notification-connector` or `@openg2p/notification` have been implemented should be verified against repository sources before asserting current state.
- The provider comparison table (Section 2) is explicitly marked point-in-time; Novu's licensing and self-hosting status should be re-checked against current reality before being treated as a definitive recommendation.
- No provider has been formally selected — the document presents the decision framework and trade-offs, not a decision.
- The two Inbox options (A and B) are framed as open architectural choices; no selection is made in this document. Synthesis passes should flag if a downstream source indicates a choice was made.
- The document does not specify how authentication and authorization for notification subscriptions will work, which is a gap for the entity synthesis pass.
