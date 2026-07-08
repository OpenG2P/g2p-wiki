---
title: 'SPAR Deployment: Helm Chart'
type: source
slug: source-gitbook-spar-deployment-helm-charts
sources:
  - gitbook/spar/deployment/helm-charts.md
related:
  - concept-openg2p-security
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-postgres-init
  - entity-spar
tags:
  - spar
  - helm
  - deployment
  - kubernetes
  - postgresql
  - keycloak
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 55f216d9c336e06296d015c1bea3018bb11cc34f0cdf5513d8fd5e54492f7bc9
source_urls:
  - 'https://docs.openg2p.org/latest/spar/deployment/helm-charts'
---
## Origin

GitBook page at `gitbook/spar/deployment/helm-charts.md`, part of the SPAR deployment guide in the OpenG2P documentation repository.

## Summary

The entire SPAR subsystem installs from a single consolidated Helm chart (`openg2p-spar`) in the `spar` repository. The chart deploys two workloads — the Mapper Partner API and the Beneficiary Portal API — and manages database and OIDC client provisioning through subcharts (`postgres-init`, `keycloak-init`). SPAR does not install its own PostgreSQL server; it uses the shared `commons-postgresql` provided by the commons environment. Partner JWS signature verification is handled in-process using the Partner Manager service as the public key backend, with no dependency on Keycloak or Keymanager for signature verification. The chart seeds four default Financial Address and ID strategies via an idempotent, append-only post-install/post-upgrade Job.

## Key claims

- A single `helm install` of `openg2p-spar` brings up the complete SPAR subsystem; there are no longer separate charts per service.
- The chart depends on a pre-existing commons environment that provides shared PostgreSQL and an Istio gateway; SPAR does not deploy its own database server.
- Database naming derives from the Helm release name (dashes become underscores), e.g. release `spar` → database `spar`, role `spar_user`.
- The `keycloak-init` subchart provisions an `openg2p-spar` OIDC client; however, SPAR itself only verifies partner JWS signatures and does not require Keycloak or Keymanager for that purpose.
- The default partner signature verification backend is `partner-mgmt`: SPAR fetches partner public keys from the Partner Manager (PM) service; `local` and `keymanager` are legacy backends.
- `global.sparJwtAuthEnabled: true` enforces JWS verification on every Mapper Partner API request; only RS256 is allowed.
- Partners are onboarded in Partner Manager, not in SPAR itself.
- The chart seeds four default strategies (1 ID type via Keycloak `sub` claim, 3 FA types: bank account, email wallet, phone/mobile wallet) using an idempotent `INSERT … ON CONFLICT (id) DO NOTHING` Job.
- Strategies are append-only and must never be deleted or have their `id` reused, because existing Financial Address mappings depend on the strategy's regex for resolution.
- There is intentionally no runtime API for creating strategies; they are managed declaratively via the chart values file (GitOps).
- The seed Job runs on both `post-install` and `post-upgrade` hooks, is resilient to ordering, and is safe to re-run.
- The recommended install path is Rancher-driven (UI form generated from `questions.yaml`); CLI install is for advanced/developer use.

## Terminology introduced

- **`openg2p-spar`** — the single consolidated Helm chart covering the entire SPAR subsystem.
- **Mapper Partner API** — the G2P-Connect-compliant ID ↔ Financial Address mapper API consumed by partner systems, routed at `/api/mapper`.
- **Beneficiary Portal API** — the REST API backing the OpenG2P Beneficiary Portal (DFSP directory + FA self-update), routed at `/api/bene-portal`.
- **`postgres-init` subchart** — creates the SPAR database and role inside the shared `commons-postgresql`.
- **`keycloak-init` subchart** — creates the `openg2p-spar` OIDC client and stores its secret.
- **`partner-mgmt` backend** — the default crypto verification backend; SPAR fetches partner public keys from Partner Manager with no local key store.
- **strategy** — a configuration record (with pinned `id`, `strategy_type`, `construct_strategy` format string, and `deconstruct_strategy` regex) that defines how Financial Addresses and IDs are built and parsed.
- **`seedData`** — the chart section that renders strategies into a ConfigMap of SQL and executes them via a post-install/post-upgrade Job.
- **`questions.yaml`** — Rancher catalog UI descriptor; exposes all changeable chart values as a form.
- **`0.0.0-develop`** — the current moving (development) chart version.

## Cross-references

- SPAR consolidated repository (`github.com/OpenG2P/spar`)
- Partner Manager (PM) service — external dependency for partner public key fetching
- OpenG2P commons environment — provides shared PostgreSQL and Istio gateway
- Keycloak — OIDC provider; client provisioned by `keycloak-init` subchart
- G2P Bridge — onboards as `PARTNER_G2P_BRIDGE` in PM via its own `pm-seed` Job; exercises the signed Bridge → SPAR resolve flow
- `openg2p-fastapi-common` / PyJWTCryptoHelper — in-process JWS verification library
- SPAR Versions page (`../versions.md`) — chart version history and image tags
- SPAR Deployment guide (`README.md`) — end-to-end install flow
- SPAR Keycloak Client page (`keycloak-client.md`) — details on the OIDC client
- SPAR Teardown guide (`teardown.md`) — uninstall including database cleanup
- FA and ID Strategy concept (`../development/tech-guides.md#fa-and-id-strategy`)

## Notes for synthesis

- The page explicitly states `keymanager` and `local` are **legacy** backends, but `local` appears as the default in the `global.sparCryptoBackend` description while `partner-mgmt` is listed as the default value — synthesis should reconcile this; `partner-mgmt` is the current default per the values table, `local`/`keymanager` are superseded.
- SPAR only verifies signatures, never signs — this asymmetry is worth surfacing in any entity page for SPAR to distinguish its security posture from signing-capable services.
- The "never delete a strategy" rule is a non-obvious operational constraint with data-integrity implications; it should be captured prominently in any SPAR entity or concept page covering Financial Addresses.
