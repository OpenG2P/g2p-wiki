---
title: 'SPAR Deployment: Helm Chart'
type: source
slug: source-gitbook-spar-deployment-helm-charts
sources:
  - gitbook/spar/deployment/helm-charts.md
related: []
tags:
  - spar
  - helm
  - deployment
  - kubernetes
  - postgresql
  - keycloak
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 57788c55c20a83c2082e17a6255b88916151006ed9390843f264dcdb7a285f1e
source_urls:
  - 'https://docs.openg2p.org/latest/spar/deployment/helm-charts'
---
## Origin

GitBook page at `spar/deployment/helm-charts.md` in the OpenG2P documentation repository, describing the consolidated `openg2p-spar` Helm chart hosted at `gitlab.com/openg2p/spar/spar` under `deployment/charts/openg2p-spar`.

## Summary

The entire SPAR subsystem is installed from a single consolidated Helm chart (`openg2p-spar`) that lives in the `spar` monorepo — there are no longer separate per-service charts. One `helm install` deploys two workloads (Mapper Partner API and Beneficiary Portal API), creates the SPAR PostgreSQL database and role inside the shared `commons-postgresql` via the `postgres-init` subchart, and seeds four default Financial Address / ID strategies into the `strategy` table via an idempotent post-install/post-upgrade Job. The chart depends on the shared commons environment (PostgreSQL and Istio gateway) already being present. SPAR verifies inbound JWS signatures against partner public keys fetched from the Partner Manager service; it never signs and maintains no local key store. Strategies are append-only, managed declaratively via the chart values, and intentionally have no runtime creation API.

## Key claims

- The `openg2p-spar` Helm chart is a single chart that installs the complete SPAR subsystem; separate per-service charts no longer exist.
- The chart deploys two workloads: Mapper Partner API (route `/api/mapper`) and Beneficiary Portal API (route `/api/bene-portal`).
- SPAR does not install its own PostgreSQL; the `postgres-init` subchart creates a SPAR database and role inside the namespace's shared `commons-postgresql`. The DB name and role are derived from the Helm release name (dashes → underscores).
- The chart ships a `questions.yaml` making it Rancher-catalog-ready; all changeable values are exposed as a form.
- SPAR verifies partner JWS signatures in-process via `openg2p-fastapi-common`'s `PyJWTCryptoHelper`; it fetches public keys from the Partner Manager service (`global.sparCryptoBackend: partner-mgmt`) and has no local key store or signing key.
- Partners are onboarded in Partner Manager, not in SPAR. The G2P Bridge chart's `pm-seed` Job onboards the Bridge as `PARTNER_G2P_BRIDGE` in PM automatically for trial environments.
- The chart seeds four default strategies (1 ID / Keycloak, 2 FA / bank account, 3 FA / email wallet, 4 FA / phone wallet) via a post-install and post-upgrade Job using `INSERT … ON CONFLICT (id) DO NOTHING` — seeding is additive and idempotent.
- Strategies are append-only and must never be deleted or have their `id` reused, because existing FA mappings depend on the regex to resolve; there is no runtime API to create strategies.
- The current moving chart version is `0.0.0-develop`; canonical version history is on the main Versions page.
- The bare API base path (e.g., `/api/mapper/`) returns 404 by design; Swagger is at `/docs`.
- Full teardown (including the DB/role left behind by `helm uninstall`) requires the bundled uninstall script documented in `teardown.md`.

## Terminology introduced

- **openg2p-spar** — the consolidated single Helm chart for the entire SPAR subsystem.
- **Mapper Partner API** — the G2P-Connect-compliant ID ↔ Financial Address mapper API consumed by partner systems; route `/api/mapper`.
- **Beneficiary Portal API** — REST API backing the OpenG2P Beneficiary Portal (DFSP directory and FA self-update); route `/api/bene-portal`.
- **postgres-init** — Helm subchart that creates the SPAR database and role inside the shared `commons-postgresql`.
- **commons-postgresql** — shared PostgreSQL instance provided by the commons environment; used by SPAR and other subsystems.
- **strategy** — a database record defining how to construct and deconstruct a Financial Address or ID; append-only, managed via chart values.
- **seedData** — chart feature that renders strategies into a ConfigMap of SQL and runs a Job to insert them idempotently on install/upgrade.
- **sparCryptoBackend** — Helm value controlling which backend SPAR uses to fetch partner public keys for JWS verification (`partner-mgmt` or legacy `local`).
- **PyJWTCryptoHelper** — `openg2p-fastapi-common` utility that handles JWS signature verification in-process.
- **PARTNER_G2P_BRIDGE** — the Partner Manager identity under which G2P Bridge is onboarded in trial environments via the Bridge chart's `pm-seed` Job.

## Cross-references

- SPAR subsystem (Mapper Partner API, Beneficiary Portal API)
- Partner Manager service (key-fetch backend for JWS verification)
- G2P Bridge (auto-onboarded as `PARTNER_G2P_BRIDGE` in PM by the Bridge chart)
- OpenG2P commons deployment (provides shared PostgreSQL and Istio gateway)
- postgres-init subchart
- openg2p-fastapi-common library (PyJWTCryptoHelper)
- Keycloak (ID strategy 1 uses the Keycloak `sub` auth claim)
- Rancher UI (catalog-driven install via `questions.yaml`)
- SPAR Versions page (chart version history)
- SPAR Teardown/Uninstall guide

## Notes for synthesis

- The entity page for SPAR should note that strategies are intentionally config-only (no runtime API) for security reasons — the source explains this explicitly and it is non-obvious.
- The JWS verification architecture (verify-only, no signing, keys fetched from PM) is a security-relevant design decision worth carrying in the entity rationale.
- The `ON CONFLICT (id) DO NOTHING` seeding pattern and the append-only strategy rule are cross-cutting constraints that affect both the deployment entity and any flow pages involving FA resolution.
- The note that the G2P Bridge `pm-seed` Job handles partner onboarding for trials is a cross-entity dependency that the Bridge and SPAR entity pages should both reference.
- Database naming derived from release name (dashes → underscores) is a convention worth noting in the entity deployment shape section.
