---
title: G2P Bridge — Versions
type: source
slug: source-gitbook-g2p-bridge-versions
sources:
  - gitbook/g2p-bridge/versions.md
related:
  - entity-g2p-bridge
  - source-gitbook-g2p-bridge-deployment-helm-charts
  - source-gitbook-g2p-bridge-deployment-readme
tags:
  - g2p-bridge
  - versioning
  - helm
  - docker
  - changelog
  - deployment
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: c6c2caaa952f0568488687d54e42b37092aa560f372753c9b01f5324b7aac7a4
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/versions'
---
## Origin

GitBook page at `gitbook/g2p-bridge/versions.md`, part of the G2P Bridge deployment documentation section.

## Summary

This page documents the versioning scheme and release history for G2P Bridge. Current versions, Helm chart links, and Docker image tags are published to a GitLab-generated changelog page and are not maintained in the GitBook source. G2P Bridge moved from a GitHub + Docker Hub + multi-repository build to a fully GitLab-hosted pipeline; the scheme produces immutable versions — `0.0.0-develop.<n>` on `develop` and a frozen `N.N.N` on release — and publishes Helm charts to the shared OpenG2P Helm registry while Docker images live in each repo's own GitLab Container Registry. The page also provides a read-only historical table of builds published before the GitLab migration and warns of a chart-naming confusion between the current `openg2p-bridge` chart and the legacy `openg2p-g2p-bridge` chart.

## Key claims

- The authoritative, always-current changelog and version list is at `https://openg2p.gitlab.io/versions/g2p-bridge-g2p-bridge/CHANGELOG.html`, generated on every build.
- Versions are immutable: `0.0.0-develop.<commit-ordinal>` on `develop`; frozen `N.N.N` on release. A version is never rebuilt or overwritten.
- Helm charts are published to the shared OpenG2P Helm registry (`gitlab.com/groups/openg2p/-/packages`); Docker images are in the repo's own GitLab Container Registry under `registry.gitlab.com/openg2p/g2p-bridge/g2p-bridge/<name>`.
- Docker image names for the current chart: `partner-api`, `bene-portal-api`, `celery`, `example-bank-api`, `example-bank-celery-beat-producers`, `example-bank-celery-workers` — all under the `openg2p-bridge-*` prefix.
- **Two charts with similar names exist and are incompatible**: `openg2p-bridge` (current; Rancher: "OpenG2P Bridge") and `openg2p-g2p-bridge` (legacy; Rancher: "OpenG2P G2P Bridge"). New installs must use `openg2p-bridge`.
- `develop` build `0.0.0-develop.41` (01-Jul-2026) replaced MOSIP Keymanager-based partner signature validation with Partner Manager (`PartnerMgmtKeyStore`) for fetching partner public keys; signature validation is enabled by default in the chart.
- `1.0.0` (26-Jun-2026) was the first consolidated chart from the single `g2p-bridge` repository (previously seven repos); incompatible with previous Helm chart versions. Partner API authentication was disabled by default; when enabled, it validated via MOSIP Keymanager.
- Legacy `openg2p-g2p-bridge` 3.0.0 (17-Apr-2026) introduced the Adapter pattern for SPAR, Warehouse/Agent interfaces for physical goods and services, and support for cash-digital, cash-physical, commodities, and services transfer types.
- The full Helm & Docker versioning strategy is documented at `https://docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci` and applies uniformly across all OpenG2P repos.

## Terminology introduced

- **`openg2p-bridge`** — the current consolidated Helm chart name (images prefixed `openg2p-bridge-*`).
- **`openg2p-g2p-bridge`** — the legacy Helm chart name (images prefixed `openg2p-g2p-bridge-*`; extra `g2p` in the name); pre-consolidation, not compatible with the current chart.
- **`0.0.0-develop.<n>`** — immutable develop-branch version scheme, where `<n>` is the commit ordinal.
- **PartnerMgmtKeyStore** — component from `openg2p-fastapi-common` used in `develop` to fetch partner public keys from the Partner Manager service, replacing MOSIP Keymanager.
- **`pm-seed` Job** — Helm post-install Job that automatically onboards partners (including `PARTNER_G2P_BRIDGE`) in Partner Manager during trial deployments.

## Cross-references

- G2P Bridge repository and Helm chart
- Partner Manager service (for partner public key lookup in `develop` builds)
- MOSIP Keymanager (used for signature validation in `1.0.0`; removed in `develop`)
- SPAR (referenced via the Adapter pattern introduced in legacy `3.0.0`)
- PBMS Gen2 (referenced as the capability baseline for legacy `3.0.0`)
- Keycloak (provisioning via `keycloak-init` added in `1.0.0`)
- OpenG2P shared Helm registry and GitLab CI pipeline

## Notes for synthesis

- The historical version table in the source is explicitly marked read-only and not updated for GitLab builds; entity pages should link to the GitLab changelog URL rather than reproduce version numbers.
- The `develop` build and `1.0.0` differ materially in authentication architecture (Keymanager vs Partner Manager); entity and flow pages covering partner authentication should reflect this split rather than treating the two as equivalent.
- The `openg2p-bridge` vs `openg2p-g2p-bridge` naming confusion is a known operator pain point; the glossary or a comparison page may benefit from calling this out explicitly.
