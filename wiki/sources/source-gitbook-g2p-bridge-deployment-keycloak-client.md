---
title: 'G2P Bridge Deployment: Keycloak Client (Legacy Keymanager Backend)'
type: source
slug: source-gitbook-g2p-bridge-deployment-keycloak-client
sources:
  - gitbook/g2p-bridge/deployment/keycloak-client.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - g2p-bridge
  - keycloak
  - keymanager
  - deployment
  - legacy
  - oidc
  - authentication
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 011d16fcbb084214498388ee20b9e1e9859c475d26c65e23842021bf23f4d960
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/deployment/keycloak-client'
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/keycloak-client.md`, part of the G2P Bridge deployment guide; describes the legacy Keycloak OIDC client used only with the `keymanager` crypto backend (Bridge version 1.0.0).

## Summary

This page is explicitly marked legacy: the current G2P Bridge verifies partner signatures against the Partner Manager (PM) service using an unauthenticated `GET /keys` call, so Keycloak and Keymanager are not needed at runtime and `keycloak-init.enabled` defaults to `false`. The Keycloak client described here (`g2p-bridge`) applies only when `global.g2pBridgeCryptoBackend: keymanager` is set, in which case the Bridge must authenticate to MOSIP Keymanager via the OAuth2 client-credentials grant. The `keycloak-init` subchart creates the client in the `staff` realm, generates a client secret stored in a Kubernetes Secret named `g2p-bridge`, and the Bridge reads that secret at runtime. A deliberate naming convention distinguishes the client secret (`g2p-bridge`) from the database secret (`<release>-db`) to avoid collision. The Keycloak client survives `helm uninstall` since it lives in Keycloak, not the release namespace, and `keycloak-init` is idempotent.

## Key claims

- The current Bridge crypto backend uses Partner Manager (`GET /keys`, unauthenticated); `keycloak-init.enabled` is `false` by default and Keycloak/Keymanager are not required.
- The legacy `g2p-bridge` OIDC client is required only when `global.g2pBridgeCryptoBackend: keymanager` is active.
- The client is confidential and service-account type (machine-to-machine, client-credentials grant), created in realm `staff` (default) at the configured Keycloak base URL.
- `keycloak-init` names the Kubernetes Secret after the client id (`g2p-bridge`); to avoid collision the Bridge database secret is explicitly named `<release>-db`.
- The key `global.g2pBridgeKeymanagerAuthEnabled` (default `false`) controls whether the Bridge authenticates to Keymanager using this client.
- The Keycloak realm/client is not namespace-scoped and survives `helm uninstall`; `keycloak-init` is idempotent on reinstall.
- The trial's `pm-seed` Job needs a Keycloak client with the `partner_manager` role, but that is the `commons-services-staff-portal` client owned by Partner Manager, not the `g2p-bridge` client.

## Terminology introduced

- **`keycloak-init` subchart** — a post-install Helm job that creates OIDC clients and their Kubernetes Secrets in Keycloak; shared pattern across OpenG2P products.
- **`keymanager` crypto backend** — legacy partner-signature-validation mechanism that delegates to MOSIP Keymanager via OAuth2; contrasted with the current local/PM-based backend.
- **`g2pBridgeKeymanagerAuthEnabled`** — Helm value that enables Keymanager authentication for the Bridge; distinct from whether the Keycloak client itself exists.
- **`pm-seed` Job** — trial-environment job that onboards partners into Partner Manager; requires its own Keycloak client (`<release>-staff-portal`), unrelated to the `g2p-bridge` client.

## Cross-references

- G2P Bridge (the component this client serves)
- MOSIP Keymanager (the service the Bridge authenticates to under the legacy backend)
- Partner Manager (PM) service (the current, non-Keycloak alternative for partner signature verification)
- OpenG2P `keycloak-init` subchart (shared provisioning mechanism across NSR, SPAR, PBMS, Bridge)
- Onboarding Partners page and Partner Signing Key page (current-model documentation)
- G2P Bridge teardown / uninstall script

## Notes for synthesis

- This page is self-labeled legacy and should be treated as describing a deprecated configuration path; any entity page for G2P Bridge should flag the keymanager backend as non-default and not recommended for new deployments.
- The secret-naming convention (`g2p-bridge` for the OIDC secret, `<release>-db` for the database) is a Bridge-specific deviation from the broader OpenG2P naming pattern and worth capturing in the Bridge entity page.
- The distinction between the `g2p-bridge` OIDC client and the `commons-services-staff-portal` client used by `pm-seed` is easy to conflate; synthesis should keep these clearly separated.
