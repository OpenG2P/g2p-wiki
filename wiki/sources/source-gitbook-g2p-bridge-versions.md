---
title: G2P Bridge — Versions & Changelog
type: source
slug: source-gitbook-g2p-bridge-versions
sources:
  - gitbook/g2p-bridge/versions.md
related: []
tags:
  - g2p-bridge
  - versioning
  - helm
  - docker
  - changelog
  - deployment
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 5fc94824645f9cbdf36e4b1482932f3e98ad7a47258d9b871c34ad2a25839509
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/versions'
---
## Origin

GitBook page at `gitbook/g2p-bridge/versions.md` in the OpenG2P documentation repository, describing the G2P Bridge versioning scheme, publishing pipeline, and historical version table.

## Summary

G2P Bridge is now built and published entirely on GitLab using OpenG2P's shared Helm and Docker packaging pipeline, replacing the former GitHub + Docker Hub approach. Each commit on `develop` produces an immutable `0.0.0-develop.<n>` image (by commit ordinal); a release cut produces a frozen `N.N.N`. Helm charts go to the shared OpenG2P Helm registry; Docker images live in the per-repo Container Registry under `openg2p/openg2p-bridge/<name>`. There are two distinct chart lines — the current `openg2p-bridge` and the legacy `openg2p-g2p-bridge` — which are incompatible; images are distinguished by the presence (`openg2p-bridge-*`) or absence (`openg2p-g2p-bridge-*`) of the extra `g2p` segment. The historical tables in the source cover builds up to `1.0.0` (stable) and `0.0.0-develop.41` (rolling develop), and legacy versions back to `1.0.2` from the old multi-repo layout.

## Key claims

- G2P Bridge build and publish pipeline moved to GitLab; previous pipeline used GitHub and Docker Hub.
- Versioning scheme: `0.0.0-develop.<commit-ordinal>` on `develop`; frozen `N.N.N` on release; no version is ever rebuilt or overwritten.
- Helm charts are published to the shared OpenG2P Helm registry; Docker images are hosted in the repo's own Container Registry.
- Docker image names for the current chart: `openg2p-bridge-partner-api`, `openg2p-bridge-bene-portal-api`, `openg2p-bridge-celery`, `openg2p-bridge-example-bank-{api,celery-beat-producers,celery-workers}`.
- **Two incompatible chart lines exist**: current `openg2p-bridge` (images `openg2p-bridge-*`) and legacy `openg2p-g2p-bridge` (images `openg2p-g2p-bridge-*`); new installs must use `openg2p-bridge`.
- `1.0.0` (stable, 26-Jun-2026): first consolidated single-chart install; source consolidated from seven repos into one (`g2p-bridge`); partner API authentication is **disabled by default** in this version; when enabled, signature validation uses MOSIP Keymanager.
- `0.0.0-develop.41` (rolling, 01-Jul-2026): partner signatures verified via Partner Manager service (`PartnerMgmtKeyStore`) — MOSIP Keymanager removed; signature validation **enabled by default** in the chart; local `.p12` signing key with demo/inline/existing-secret modes; sanity smoke + e2e run as post-install hook.
- Legacy `openg2p-g2p-bridge` 3.0.0 (17-Apr-2026) was the last pre-consolidation release: multi-chart-to-one overhaul, added Adapter pattern for SPAR, support for cash-digital, cash-physical, commodities, and services.
- Canonical changelog and current Helm/Docker links are generated on every build at `https://openg2p.github.io/versions/g2p-bridge-g2p-bridge/CHANGELOG.html`; the historical tables in this doc are read-only records.

## Terminology introduced

- **`openg2p-bridge`** — the current Helm chart line (post-consolidation); Rancher display name "OpenG2P Bridge".
- **`openg2p-g2p-bridge`** — the legacy Helm chart line (pre-consolidation); Rancher display name "OpenG2P G2P Bridge"; incompatible with the current chart.
- **Partner Manager (PM) / `PartnerMgmtKeyStore`** — service used in the `develop` line to fetch partner public keys for signature verification, replacing MOSIP Keymanager.
- **`pm-seed` Job** — a Helm install-time Job that onboards partners (including `PARTNER_G2P_BRIDGE`) into Partner Manager automatically during a trial install.
- **`keycloak-init`** — Helm hook that provisions a Keycloak client, introduced in `1.0.0`.
- **`develop.<n>`** — immutable develop-channel image tag where `n` is the commit ordinal.

## Cross-references

- OpenG2P shared Helm & Docker packaging pipeline (same scheme across all OpenG2P repos)
- MOSIP Keymanager (used for partner API signature validation in `1.0.0`; removed in `develop` line)
- Partner Manager service (replaces MOSIP Keymanager in `develop` line)
- SPAR (Social Protection Account Registry) — Adapter pattern introduced in legacy 3.0.0
- PBMS (Payments and Benefits Management System) — referenced in legacy 3.0.0 context
- Keycloak — client provisioned via `keycloak-init` hook in `1.0.0`
- G2P Bridge example bank — included as separate Docker images in both `1.0.0` and develop builds

## Notes for synthesis

- The authentication default differs between chart versions: `1.0.0` ships with partner API auth **off** (MOSIP Keymanager path when on); `develop` ships with auth **on** (Partner Manager path). Entity pages for G2P Bridge should capture this as a versioned behaviour difference, not a single authoritative state.
- The transition from MOSIP Keymanager to Partner Manager for signature verification is a significant architectural change visible only by comparing version notes; it is not explained in a dedicated design document in this source.
- The historical tables are explicitly marked read-only; the source instructs readers to use the generated changelog page for current state. Any entity page citing specific version numbers should note they may be stale.
- The Celery image consolidation (single image run as beat producer or worker via Helm config, introduced in `1.0.0`) is a deployment-shape detail worth capturing in the entity's deployment section.
