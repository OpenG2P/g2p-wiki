---
title: Configure WebSub Partner on Social Registry
type: source
slug: source-gitbook-configure-websub-partner-on-social-registry
sources: [gitbook/products/registry/registry/social-registry/features/data-share/data-sharing-websub/user-guides/configure-websub-partner-on-social-registry.md]
related: []
tags: [websub, social-registry, keycloak, data-sharing, partner-configuration]
created: 2026-05-01
updated: 2026-05-01
confidence: low
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/data-share/data-sharing-websub/user-guides/configure-websub-partner-on-social-registry.md`.

## Summary

This source is a user guide for onboarding an external partner onto the Social Registry's WebSub event-subscription mechanism. It describes how to create a Keycloak client for the partner with service-account-only authentication and no interactive flows, then assign per-event realm roles that gate which WebSub event streams the partner may subscribe to. The guide also references a second configuration step inside Social Registry itself, but that step is explicitly left as a TODO with a pointer to the developer-zone module documentation.

## Key claims

- A Keycloak client for the subscribing partner must be created in the same realm as the SR client; Client Authentication must be enabled, and Standard Flow, Implicit Flow, and Direct Access Grants must all be disabled; only Service Account Roles should be enabled.
- Event-subscription access is granted by assigning realm roles of the form `SUBSCRIBE_<event_name>_INDIVIDUAL` to the partner's Keycloak service account.
- Four specific roles are named: `SUBSCRIBE_WEBSUB_GROUP_CREATED_INDIVIDUAL`, `SUBSCRIBE_WEBSUB_GROUP_UPDATED_INDIVIDUAL`, `SUBSCRIBE_WEBSUB_INDIVIDUAL_CREATED_INDIVIDUAL`, `SUBSCRIBE_WEBSUB_INDIVIDUAL_UPDATED_INDIVIDUAL`.
- A second configuration step ("Configure Partner in Social Registry") exists but is not documented in this source; it is marked TODO and deferred to the `g2p-registry-datashare-websub` module's configuration reference.

## Terminology introduced

- **WebSub partner** — an external system or organisation subscribing to Social Registry change events via the WebSub protocol.
- `SUBSCRIBE_<event_name>_INDIVIDUAL` — the realm-role naming convention that controls which event streams a partner's service account may subscribe to.

## Cross-references

- Social Registry (SR) — the system that publishes WebSub events.
- Keycloak — the identity provider used to authenticate subscribing partners.
- g2p-registry-datashare-websub Odoo module — contains the canonical configuration reference for the partner-side Social Registry setup.

## Notes for synthesis

- The "Configure Partner in Social Registry" section is a stub (TODO), so this guide is incomplete; the entity page for Social Registry or the datashare-websub module should note that partner configuration documentation is not yet written.
- Confidence is set to `low` because half of the guide is absent and the only actionable content is the Keycloak setup steps.
