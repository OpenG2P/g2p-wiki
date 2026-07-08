---
title: SPAR Versions
type: source
slug: source-gitbook-spar-versions
sources:
  - gitbook/spar/versions.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-postgres-init
  - entity-spar
tags:
  - spar
  - helm
  - deployment
  - versioning
  - release
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c3ee205b41c360c8789d93307ae6e51839320b4ba650aecc7b9697bdf2ffd10c
source_urls:
  - 'https://docs.openg2p.org/latest/spar/versions'
---
## Origin

GitBook page at `gitbook/spar/versions.md` documenting the Helm chart versions and release history for the SPAR subsystem.

## Summary

SPAR is distributed via two distinct Helm chart lineages that share the same Docker images but are incompatible with each other. The current, consolidated chart is named `openg2p-spar` (visible in Rancher as "OpenG2P SPAR") and installs the full SPAR subsystem from a single chart. The legacy chart is named `spar` and predates the consolidation. Two active versions exist on the current chart line: the rolling `develop` build (versioned `0.0.0-develop.<run>`) and the stable `1.0.0` release. The key architectural difference between them is signature verification: `1.0.0` uses MOSIP Keymanager, while `develop` replaces it with Partner Manager (PM) service-based verification using `PartnerMgmtKeyStore`. Helm chart versions are derived from the branch name at publish time, not from `Chart.yaml`.

## Key claims

- The canonical current Helm chart is `openg2p-spar`; the legacy chart is `spar` — the two are not compatible despite sharing Docker image names.
- A single `openg2p-spar` chart installs the complete SPAR subsystem: Mapper Partner API, Beneficiary Portal API, PostgreSQL database/role (via `postgres-init`), Keycloak realms/clients (via `keycloak-init`), and SPAR reference seed data.
- All SPAR source lives in one repository: `github.com/OpenG2P/spar`.
- The `develop` build replaces MOSIP Keymanager with Partner Manager (PM) for signature verification; partner public keys are fetched from PM rather than a local key store.
- In the `develop` build, partner signature verification is ON by default; the G2P Bridge chart onboards `PARTNER_G2P_BRIDGE` in PM so Bridge→SPAR resolve verifies out of the box.
- Stable `1.0.0` uses MOSIP Keymanager for signature verification and provisions a Keycloak OIDC client (`openg2p-spar` in the `staff` realm) to authenticate the Mapper API to Keymanager.
- Helm chart version is injected at publish time via `helm package --version` from the branch name; the `version:` field in `Chart.yaml` is only a placeholder.
- Pre-release `*-develop.*` builds are hidden from `helm search`/`helm install` by default and require `--devel`; Rancher lists them but treats only frozen `N.N.N` as "latest".
- A one-off custom chart version can be published by running the "Publish SPAR Helm chart" workflow manually with an explicit `version` parameter.
- Legacy `spar` chart 2.0.0 (Apr 2026) introduced breaking changes: replaced `spar-mapper-api` with `spar-partner-api` and `self-service-api` with `spar-bene-portal-api`; rationalised DFSP models to BANK, BRANCH, and WALLET-PROVIDER.

## Terminology introduced

- **`openg2p-spar`** — the current, consolidated Helm chart name (distinct from the legacy `spar` chart).
- **`spar`** — the legacy Helm chart name, predating the consolidation.
- **Partner Manager (PM)** — service used in the `develop` build to store and serve partner public keys for signature verification, replacing MOSIP Keymanager.
- **`PartnerMgmtKeyStore`** — the `openg2p-fastapi-common` class used by SPAR `develop` for PM-based signature verification.
- **`postgres-init`** / **`keycloak-init`** — subcharts bundled in `openg2p-spar` that handle database role provisioning and Keycloak realm/client setup respectively.
- **SPAR reference (strategy) seed data** — initial configuration data seeded by the consolidated chart at install time.
- **Branch-derived versioning** — the scheme where published Helm chart version is derived from the git branch name at CI publish time, not from `Chart.yaml`.

## Cross-references

- SPAR Mapper Partner API (Docker image: `openg2p-spar-mapper-partner-api`)
- SPAR Beneficiary Portal API (Docker image: `openg2p-spar-bene-portal-api`)
- MOSIP Keymanager (used for signature verification in SPAR 1.0.0)
- Partner Manager service (replaces Keymanager in SPAR develop build)
- G2P Bridge (onboards `PARTNER_G2P_BRIDGE` in PM for Bridge→SPAR signed resolve)
- openg2p-fastapi-common (provides `PartnerMgmtKeyStore`)
- Keycloak (realm/client provisioning via `keycloak-init` subchart)
- PostgreSQL (database provisioning via `postgres-init` subchart)
- Rancher (Helm catalog and app list where chart names can be confused)

## Notes for synthesis

- The chart name collision (`openg2p-spar` vs `spar`) is explicitly called out as a known operator hazard — worth surfacing in any SPAR entity page or deployment playbook.
- The migration from MOSIP Keymanager to Partner Manager for signature verification is a significant architectural shift between `1.0.0` and `develop`; any entity page describing SPAR's auth/signing model should note which version it applies to.
- Legacy versions `1.0.0` (May 2024) and `1.1.0` (Nov 2025) of the `spar` chart have no content documented beyond their dates — the source is sparse for those rows.
