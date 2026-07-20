---
title: SPAR Versions and Changelog
type: source
slug: source-gitbook-spar-versions
sources:
  - gitbook/spar/versions.md
related:
  - entity-spar
tags:
  - spar
  - versioning
  - helm
  - docker
  - deployment
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: b9375ef72fd91599773800e00abf802a0d187ac55bae7e9af8d12c645148392a
source_urls:
  - 'https://docs.openg2p.org/latest/spar/versions'
---
## Origin

GitBook documentation page at `gitbook/spar/versions.md`, serving as the versioning reference for the SPAR (Social Protection Account Registry) product.

## Summary

SPAR has migrated its build and publish pipeline from GitHub and Docker Hub to GitLab, adopting OpenG2P's shared Helm and Docker packaging pipeline. Each commit produces an immutable version (`0.0.0-develop.<n>` on the develop branch, frozen `N.N.N` on release), and versions are never rebuilt or overwritten. Helm charts are published to the shared OpenG2P Helm registry; Docker images live in SPAR's own GitLab Container Registry. There are two chart lineages — the current `openg2p-spar` chart and the legacy `spar` chart — which are incompatible with each other. A key architectural shift between 1.0.0 and the current develop build is the replacement of MOSIP Keymanager with the Partner Manager (PM) service for partner signature verification.

## Key claims

- The authoritative changelog and current version are at the generated changelog page on GitLab Pages; the historical tables in the document cover only pre-GitLab builds.
- SPAR's current chart is named `openg2p-spar`; the legacy chart is named `spar`. Both use `openg2p-spar-*` Docker images, so the chart name is the only distinguishing factor, and they are not compatible.
- The two SPAR runtime images are `mapper-partner-api` and `bene-portal-api`, hosted at `registry.gitlab.com/openg2p/spar/spar/<name>`.
- Version 1.0.0 (stable, 27-Jun-2026): signature verification via MOSIP Keymanager; Keycloak client provisioning via `keycloak-init` subchart; aligned Keycloak/auth config with NSR conventions using `global` values; fixed Helm rendering errors; added uninstall script.
- Current develop build (`0.0.0-develop.26`, 01-Jul-2026): partner signature verification moved from MOSIP Keymanager to the Partner Manager (PM) service via `openg2p-fastapi-common` `PartnerMgmtKeyStore`; verification is on by default against public keys from PM; SPAR only verifies (no signing key of its own).
- Legacy `spar` chart version 2.0.0 (17-Apr-2026) introduced breaking changes: replaced `self-service-api` with `spar-bene-portal-api` and replaced `spar-mapper-api` with `spar-partner-api`; rationalized DFSP models to BANK, BRANCH, and WALLET-PROVIDER.
- The versioning scheme is shared across all OpenG2P repos and documented at the Helm & Docker Versioning Strategy and CI page.

## Terminology introduced

- **`openg2p-spar`** — the current consolidated SPAR Helm chart (Rancher display name: "OpenG2P SPAR").
- **`spar`** — the legacy per-service SPAR Helm chart; incompatible with `openg2p-spar`.
- **`mapper-partner-api`** — the SPAR runtime that handles mapper/partner-facing API requests.
- **`bene-portal-api`** — the SPAR runtime that serves the beneficiary portal API (replaced the former `self-service-api`).
- **`PartnerMgmtKeyStore`** — an `openg2p-fastapi-common` class used by the develop build to verify partner signatures via the Partner Manager service, replacing MOSIP Keymanager.
- **promote-on-release** — the practice of freezing a `N.N.N` version tag at release time without rebuilding.

## Cross-references

- SPAR (Social Protection Account Registry) — the product this page versions.
- Partner Manager (PM) service — used in develop builds for partner signature verification.
- MOSIP Keymanager — used in 1.0.0 for signature verification; replaced in develop.
- Keycloak / `keycloak-init` subchart — used in 1.0.0 to provision the `openg2p-spar` OIDC client in the `staff` realm.
- National Social Registry (NSR) — conventions referenced for Keycloak/auth alignment in 1.0.0.
- G2P Bridge — mentioned as a partner onboarded in PM; its chart onboards `PARTNER_G2P_BRIDGE` so signed Bridge→SPAR resolve works out of the box in develop.
- OpenG2P shared Helm registry — `gitlab.com/groups/openg2p/-/packages`.
- `openg2p-fastapi-common` — shared Python library providing `PartnerMgmtKeyStore`.

## Notes for synthesis

- The document explicitly states the historical tables are not updated for GitLab builds; any entity page citing specific version numbers should note they refer to pre-GitLab builds only.
- The migration from MOSIP Keymanager to PM-based verification is a significant architectural dependency change and should be reflected in the entity-spar page's Dependencies and Rationale sections.
- There is a naming ambiguity risk: `spar-partner-api` (introduced in legacy 2.0.0) appears to be an intermediate name that was later renamed to `mapper-partner-api` in the current chart. Synthesis should reconcile these names against the entity page.
