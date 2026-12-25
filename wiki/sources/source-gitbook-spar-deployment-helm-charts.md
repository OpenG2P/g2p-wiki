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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 27670a71bf4e3b51e350448ff2e1f276278e19c51f078326681266c624815db4
source_urls:
  - https://docs.openg2p.org/products/spar/deployment/helm-charts
---
## Origin

GitBook page at `gitbook/spar/deployment/helm-charts.md`, documenting the single consolidated `openg2p-spar` Helm chart in the `OpenG2P/spar` repository.

## Summary

The entire SPAR subsystem installs from a single Helm chart (`openg2p-spar`) in the consolidated `spar` repository; there are no longer separate per-service charts. The chart deploys two workloads — the Mapper Partner API and the Beneficiary Portal API — and provisions their PostgreSQL database and role inside the shared `commons-postgresql` instance rather than running its own database server. Partner JWS signature verification is configured at the chart level, with public keys fetched from Partner Manager at runtime. A seed Job runs on every install and upgrade to populate a `strategy` table with Financial Address and ID strategy definitions; the seeding is additive and idempotent (uses `INSERT … ON CONFLICT DO NOTHING`). Strategies are append-only and managed declaratively through the chart, with no runtime API to create them.

## Key claims

- One `helm install` of `openg2p-spar` brings up the complete SPAR subsystem including Mapper Partner API, Beneficiary Portal API, PostgreSQL database/role, and Keycloak client.
- SPAR does not install its own PostgreSQL; the `postgres-init` subchart creates the SPAR database and role inside the namespace's `commons-postgresql`.
- Database and role names are derived from the Helm release name (dashes become underscores), e.g. release `spar` → database `spar`, role `spar_user`.
- SPAR only verifies partner JWS signatures — it never signs — so no signing key or `.p12` is required.
- Partner public keys are fetched from Partner Manager (`global.sparCryptoBackend: partner-mgmt`); `local` is a legacy option.
- `global.sparCryptoAllowedAlgorithms` defaults to `RS256`; `none` and HMAC algorithms are always rejected.
- Partners are onboarded in Partner Manager, not in SPAR directly.
- The seed Job runs as a Helm `post-install` and `post-upgrade` hook, waits for the database and `strategy` table to exist, and inserts rows with `INSERT … ON CONFLICT (id) DO NOTHING`.
- Four default strategies are seeded: id 1 (Keycloak ID from `sub` claim), id 2 (bank account FA), id 3 (email wallet FA), id 4 (phone/mobile wallet FA).
- Strategies are append-only and must never have their `id` reused or removed, because existing FA mappings depend on the regex to resolve.
- There is intentionally no runtime API to create strategies; they are managed declaratively via the chart.
- The chart ships a `questions.yaml` making all changeable values available as a form in the Rancher catalog UI.
- The chart depends on the shared `commons` environment (providing PostgreSQL and Istio gateway) being pre-installed; SPAR itself needs no runtime key service.

## Terminology introduced

- **openg2p-spar** — the single consolidated Helm chart for the entire SPAR subsystem.
- **postgres-init** — subchart responsible for creating the SPAR database and role inside the shared `commons-postgresql`.
- **commons-postgresql** — the shared PostgreSQL instance provided by the OpenG2P commons environment, used by SPAR rather than a per-service database.
- **seedData.strategies** — Helm values list defining Financial Address and ID strategies seeded into the `strategy` table on install/upgrade.
- **strategy** — a database record with `id`, `strategy_type`, `construct_strategy` (format string), and `deconstruct_strategy` (regex) that governs how SPAR builds and parses Financial Addresses and IDs.
- **partner-mgmt** — the `sparCryptoBackend` value that tells SPAR to fetch partner public keys from Partner Manager for JWS verification.
- **PARTNER_G2P_BRIDGE** — the identifier under which the G2P Bridge is onboarded in Partner Manager by the Bridge chart's `pm-seed` Job.
- **questions.yaml** — Rancher-specific file that surfaces Helm values as a UI form in the Rancher catalog.

## Cross-references

- SPAR Mapper Partner API (`openg2p/openg2p-spar-mapper-partner-api`)
- SPAR Beneficiary Portal API (`openg2p/openg2p-spar-bene-portal-api`)
- Partner Manager (PM) service — provides partner public keys for JWS verification
- OpenG2P commons environment — provides shared PostgreSQL and Istio gateway
- G2P Bridge — onboarded in Partner Manager as `PARTNER_G2P_BRIDGE` by the Bridge chart's seed Job
- `openg2p-fastapi-common` / PyJWTCryptoHelper — library implementing partner signature verification
- SPAR Versions page (`gitbook/spar/versions.md`) — chart version history and image tags
- SPAR Teardown / Uninstall page (`gitbook/spar/deployment/teardown.md`)
- SPAR Deployment guide (`gitbook/spar/deployment/README.md`)
- SPAR FA and ID Strategy tech guide (`gitbook/spar/development/tech-guides.md`)

## Notes for synthesis

- The "append-only, never delete a strategy" rule is a critical operational constraint with no enforcement mechanism in code — it is enforced solely by documentation and the absence of a runtime API. Worth surfacing in any entity or concept page covering SPAR strategies.
- The strategy seeding mechanism (ConfigMap of SQL + hook Job with idempotent inserts) is a pattern worth noting for the entity page, as it implies strategies can only be added via Helm upgrade, not through the running system.
- The `local` crypto backend for partner key storage is described as a legacy option; synthesis should flag this as a deprecated path.
- The bare API base paths (`/api/mapper/`, `/api/bene-portal/`) return 404 by design — a non-obvious behaviour worth capturing in the entity page.

## Links in the source

- [openg2p-spar](https://github.com/OpenG2P/spar/tree/develop/deployment/charts/openg2p-spar)
