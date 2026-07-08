---
title: SPAR Keycloak Client (Legacy Keymanager Backend)
type: source
slug: source-gitbook-spar-deployment-keycloak-client
sources:
  - gitbook/spar/deployment/keycloak-client.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - spar
  - keycloak
  - keymanager
  - oidc
  - legacy
  - deployment
  - authentication
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 7a09b3b3b300d0553315cbd0428dcbeb0b5c4edacf53288a5e3ad08a22f00bdd
source_urls:
  - 'https://docs.openg2p.org/latest/spar/deployment/keycloak-client'
---
## Origin

GitBook page at `gitbook/spar/deployment/keycloak-client.md`, part of the SPAR deployment guide section, explicitly marked as a legacy page covering SPAR 1.0.0's Keymanager crypto backend.

## Summary

This page documents the `openg2p-spar` Keycloak OIDC client that was required when SPAR used the legacy `keymanager` crypto backend (SPAR 1.0.0). The current SPAR deployment uses `sparCryptoBackend=partner-mgmt`, which verifies partner signatures via the Partner Manager service and requires no Keymanager or OIDC client at runtime — `keycloak-init.enabled` defaults to `false` in the current model. For the legacy keymanager path, the SPAR Mapper API needed a confidential service-account OIDC client to authenticate to Keymanager via the client-credentials grant. The `keycloak-init` subchart provisions this client idempotently and stores the generated secret in a Kubernetes Secret.

## Key claims

- The current SPAR (`sparCryptoBackend=partner-mgmt`) fetches partner public keys from the Partner Manager service and does **not** need Keymanager or a Keycloak OIDC client; `keycloak-init.enabled` defaults to `false`.
- The `openg2p-spar` Keycloak client is only needed when deliberately switching to the legacy `keymanager` backend (SPAR 1.0.0).
- In the legacy model, the SPAR Mapper API uses the client-credentials grant to exchange its client id and secret for a token, then calls Keymanager's `jwtVerify` endpoint using that token.
- The client is confidential and service-account only (machine-to-machine), with no browser redirect URIs or web origins provisioned.
- The `keycloak-init` subchart creates the client in realm `staff` (default) at `http://commons-keycloak:80` and stores the generated secret in a Kubernetes Secret named after the client id (key: `client_secret`).
- `keycloak-init` is idempotent — reinstalling reuses the existing client and secret.
- The Keycloak client survives `helm uninstall` because it lives in Keycloak, not in the release namespace; the uninstall script preserves it by default.
- Other OpenG2P products (NSR, G2P Bridge, PBMS) follow the same `keycloak-init` pattern for service client provisioning.

## Terminology introduced

- `sparCryptoBackend` — Helm value that selects the partner signature verification backend; `partner-mgmt` (current) vs `keymanager` (legacy 1.0.0).
- `keycloak-init` — SPAR subchart responsible for idempotently provisioning the OIDC client and Kubernetes Secret in Keycloak.
- `openg2p-spar` — the default OIDC client id (and Kubernetes Secret name) used by SPAR in the legacy keymanager backend.
- `jwtVerify` — the Keymanager endpoint SPAR calls to validate partner signatures in the legacy model.
- `global.authClientId`, `global.authClientSecret`, `global.authClientSecretKey` — Helm values controlling the OIDC client identity consumed by the Mapper API.

## Cross-references

- SPAR Mapper Partner API (the component that consumes the Keycloak client)
- MOSIP Keymanager (the signature verification service in the legacy backend)
- Partner Manager (the current backend for partner signature verification)
- NSR, G2P Bridge, PBMS (other OpenG2P products using the same keycloak-init pattern)
- SPAR Privacy and Security feature page (the current model reference)
- SPAR teardown/uninstall script

## Notes for synthesis

- This page is explicitly marked legacy; synthesis passes should treat the `keymanager` backend as a deprecated code path, not the default.
- The flip from `keycloak-init.enabled: true` (legacy default) to `false` (current default) is a significant behavioural change that entity pages for SPAR should surface clearly to avoid operator confusion.
- The pattern of using `keycloak-init` for machine identity is shared across the OpenG2P platform; a concept or comparison page on platform-wide service identity provisioning could link here as a concrete example.
