---
title: 'G2P Bridge Deployment: Keycloak Client (Historical)'
type: source
slug: source-gitbook-g2p-bridge-deployment-keycloak-client
sources:
  - gitbook/g2p-bridge/deployment/keycloak-client.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
  - source-gitbook-g2p-bridge-deployment-readme
tags:
  - g2p-bridge
  - keycloak
  - keymanager
  - historical
  - deprecated
  - partner-signing
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 4a49bd9b7616ea9c29945705dea1429a7f6cfb98806d6c0c9f21831a6a9a22f8
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/deployment/keycloak-client
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/keycloak-client.md`, part of the G2P Bridge deployment documentation section; flagged in its own description as historical.

## Summary

This page documents a removed feature: an optional Keymanager crypto backend that shipped in G2P Bridge version 1.0.0. When enabled, the Bridge authenticated to MOSIP Keymanager as a confidential `g2p-bridge` OIDC client, provisioned by the `keycloak-init` subchart, to validate partner signatures. That backend and all associated Helm values (`global.g2pBridge*`, `keycloak-init.*`) were removed in versions after 1.0.0. The current Bridge validates partner signatures entirely in-process, fetching public keys from the Partner Manager (PM) service via an unauthenticated `GET /keys` endpoint — no Keycloak or external key service required at runtime. A Keycloak client with a `partner_manager` role still exists for the trial partner-onboarding job (`pm-register` / `pm-seed`), but that belongs to Partner Manager's `commons-services-staff-portal` client and is unrelated to the removed `g2p-bridge` client.

## Key claims

- Version 1.0.0 shipped an optional **Keymanager crypto backend** for partner-signature validation.
- That backend provisioned a confidential OIDC client named `g2p-bridge` in Keycloak via the `keycloak-init` subchart.
- The `keycloak-init` dependency and all `global.g2pBridge*` / `keycloak-init.*` Helm values have been **removed** from the chart in post-1.0.0 versions.
- The current partner-signature verification model is **in-process**, consuming public keys from the Partner Manager service at `GET /keys` (unauthenticated).
- The trial onboarding job (`pm-register` / `pm-seed`) still uses a Keycloak client, but it carries the `partner_manager` role and belongs to Partner Manager, not to G2P Bridge.

## Terminology introduced

- **Keymanager crypto backend** — the now-removed optional component that delegated partner-signature crypto to MOSIP Keymanager via an OIDC flow.
- **`g2p-bridge` OIDC client** — the Keycloak confidential client provisioned by `keycloak-init` for the removed backend; distinct from Partner Manager's `commons-services-staff-portal` client.
- **`pm-register` / `pm-seed`** — trial partner-onboarding jobs that still use a Keycloak client (via Partner Manager's client, not the removed one).

## Cross-references

- G2P Bridge (the service this page documents a removed feature of)
- MOSIP Keymanager (the external key service that the removed backend authenticated to)
- Partner Manager (`GET /keys` endpoint; current public-key source for in-process verification)
- `keycloak-init` subchart (removed dependency that provisioned the `g2p-bridge` OIDC client)
- Onboarding Partners page and Partner Signing Key page (current model documentation)

## Notes for synthesis

- This page is explicitly marked historical; any entity or comparison page for G2P Bridge should note that the `keycloak-init` dependency existed in ≤1.0.0 and was subsequently removed — it is **dead configuration** in current charts.
- The distinction between the removed `g2p-bridge` Keycloak client and the still-live `commons-services-staff-portal` client (used by Partner Manager's onboarding jobs) is easy to conflate; synthesis should preserve this separation clearly in entity pages for both G2P Bridge and Keycloak Init.
- The `entity-keycloak-init` page should flag that its role in G2P Bridge deployments is historical and no longer load-bearing at runtime.
