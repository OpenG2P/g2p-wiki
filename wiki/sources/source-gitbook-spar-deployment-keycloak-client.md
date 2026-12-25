---
title: 'SPAR Deployment: Keycloak Client (Historical)'
type: source
slug: source-gitbook-spar-deployment-keycloak-client
sources:
  - gitbook/spar/deployment/keycloak-client.md
related:
  - entity-spar
  - entity-keycloak-init
tags:
  - spar
  - keycloak
  - deployment
  - historical
  - deprecated
  - keymanager
  - partner-signatures
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 299bf4f10ca0b2904634279c07aebc6ce4fb2f68b3d2d448af2e10515f136b8c
source_urls:
  - https://docs.openg2p.org/products/spar/deployment/keycloak-client
---
## Origin

GitBook page at `gitbook/spar/deployment/keycloak-client.md`, explicitly marked as a historical/removed feature page.

## Summary

This page documents a now-removed SPAR feature: in SPAR 1.0.0, the Mapper Partner API included an optional Keymanager crypto backend that authenticated to MOSIP Keymanager as a confidential OIDC client (`openg2p-spar`) via Keycloak, provisioned by the `keycloak-init` subchart, in order to verify partner signatures. This backend — along with its `keycloak-init` Helm dependency and the associated `global.authClient*`, `keycloak-init.*`, and `KEYMANAGER_*` chart values — was removed in versions after 1.0.0. The current SPAR verifies partner signatures in-process using public keys fetched from the Partner Manager (PM) service (`GET /keys`, unauthenticated), requiring no Keycloak or external key service at runtime.

## Key claims

- SPAR 1.0.0 shipped an optional Keymanager crypto backend for partner signature verification.
- The Mapper Partner API authenticated to MOSIP Keymanager as a confidential OIDC client named `openg2p-spar`.
- The `keycloak-init` subchart provisioned this client automatically.
- The Keymanager backend and all associated Helm values (`global.authClient*`, `keycloak-init.*`, `KEYMANAGER_*`) have been removed in versions after 1.0.0.
- Current SPAR verifies partner signatures in-process against public keys from the Partner Manager service (`GET /keys`), which is unauthenticated.
- No Keycloak or external key service is required at runtime in the current model.

## Terminology introduced

- **Keymanager** — MOSIP's key management service; was used as a crypto backend for partner signature verification in SPAR 1.0.0.
- **`openg2p-spar`** — name of the OIDC confidential client that SPAR registered with Keycloak/Keymanager in the historical model.
- **`keycloak-init` subchart** — Helm subchart responsible for provisioning the OIDC client; removed along with the Keymanager backend.
- **Partner Manager (PM)** — the current service providing partner public keys via `GET /keys` for in-process signature verification.

## Cross-references

- SPAR (Social Protection Account Repository) — the entity whose deployment this page documents.
- MOSIP Keymanager — external key management service, previously integrated, now removed.
- Keycloak — identity provider used to provision the OIDC client in the historical model.
- Partner Manager service — current provider of partner public keys.
- SPAR Privacy & Security feature page — referenced as the canonical source for the current signature verification model.

## Notes for synthesis

- This page is explicitly marked historical; its claims about Keymanager/Keycloak apply only to SPAR 1.0.0 and should not be presented as current behaviour.
- The entity-spar page should note the architectural shift: from external Keymanager-based partner signature verification to in-process verification against PM-served public keys.
- The entity-keycloak-init page should note that SPAR is no longer a consumer of that subchart.
- No contradiction with other sources is implied, but synthesis should confirm that current SPAR deployment docs (helm charts, values files) are consistent with the Keymanager removal.
