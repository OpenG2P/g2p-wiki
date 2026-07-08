---
title: 'G2P Bridge: Versions'
type: source
slug: source-gitbook-g2p-bridge-versions
sources:
  - gitbook/g2p-bridge/versions.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-pbms
  - entity-postgres-init
  - entity-spar
tags:
  - g2p-bridge
  - helm
  - deployment
  - versioning
  - docker
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 5a41880d967ec315d118a2206867012a01d45082985962d8f1d15a47a2a07708
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/versions'
---
## Origin

GitBook page at `gitbook/g2p-bridge/versions.md` documenting the G2P Bridge Helm chart versions, the split between the current consolidated chart and legacy multi-chart line, and the chart versioning scheme.

## Summary

G2P Bridge ships as two distinct Helm chart families that are not compatible with each other and are easily confused due to near-identical names. The current, consolidated chart is named `openg2p-bridge` (Rancher: "OpenG2P Bridge") and installs the entire subsystem from a single chart backed by the `g2p-bridge` repository; its Docker images carry the `openg2p-bridge-*` prefix. The legacy multi-chart line is named `openg2p-g2p-bridge` (Rancher: "OpenG2P G2P Bridge") with images prefixed `openg2p-g2p-bridge-*`, and was built from multiple repositories that have since been consolidated. The latest stable release of the current chart is `1.0.0` (26-Jun-2026), with a rolling `0.0.0-develop.<run-number>` build tracking the `develop` branch. The chart version is derived from the branch name at publish time, not from `Chart.yaml`; pre-release `*-develop.*` builds require `--devel` to surface in `helm search`.

## Key claims

- The current consolidated Helm chart is `openg2p-bridge`; the legacy line is `openg2p-g2p-bridge` — they differ by the extra `g2p` segment and are mutually incompatible.
- All source for the current chart now lives in one repository: `g2p-bridge` (previously split across seven repos).
- A single `openg2p-bridge` chart deploys the complete subsystem: partner API, beneficiary-portal API, Celery beat producer and workers, bundled Redis, PostgreSQL (via `postgres-init`), Keycloak OIDC client (via `keycloak-init`), and optionally the Example Bank simulator.
- In `1.0.0`, Partner API signature validation is **disabled by default**; when enabled it validates via MOSIP Keymanager.
- In `develop` (chart `0.0.0-develop.*`), signature validation is **enabled by default** and partner public keys are fetched from the Partner Manager service (`PartnerMgmtKeyStore`) — MOSIP Keymanager and local key stores are no longer used.
- The `develop` build adds a pre-upgrade DB password-sync hook, fail-loud migrate, and runs sanity smoke + e2e tests as a post-install hook by default.
- The published chart version is injected via `helm package --version` from the branch name; the `version:` field in `Chart.yaml` is only a placeholder.
- Branch naming scheme: `develop` → `0.0.0-develop.<run>`, `N.N` → `N.N.0-develop.<run>`, `N.N.N` → frozen `N.N.N`.
- One-off custom versions can be published by manually triggering the "Publish G2P Bridge Helm chart" GitHub Actions workflow with an explicit `version` input.
- Latest legacy chart version is `openg2p-g2p-bridge 3.0.0` (17-Apr-2026), using runtime images tagged `v2.1.0`.

## Terminology introduced

- **`openg2p-bridge`** — current consolidated Helm chart name; appears as "OpenG2P Bridge" in Rancher.
- **`openg2p-g2p-bridge`** — legacy multi-chart Helm line; appears as "OpenG2P G2P Bridge" in Rancher.
- **Example Bank** — bundled bank simulator shipped as optional components within the `openg2p-bridge` chart (`openg2p-bridge-example-bank-{api,celery-beat-producers,celery-workers}`).
- **`postgres-init`** — sub-chart that provisions the PostgreSQL database and role.
- **`keycloak-init`** — sub-chart that provisions the Keycloak OIDC client.
- **`PartnerMgmtKeyStore`** — component of `openg2p-fastapi-common` used in the `develop` chart to fetch partner public keys from Partner Manager for signature verification.
- **`pm-seed` Job** — Kubernetes Job in the chart that automatically onboards partners (including `PARTNER_G2P_BRIDGE`) in Partner Manager during trial deployments.

## Cross-references

- G2P Bridge partner API and beneficiary-portal API
- Celery beat producer and workers (async disbursement processing)
- Partner Manager service (replaces MOSIP Keymanager for key retrieval in `develop` builds)
- MOSIP Keymanager (used in `1.0.0` for partner API signature validation; removed in `develop`)
- SPAR (referenced via the Adapter pattern introduced in legacy `3.0.0`)
- PBMS Gen2 (legacy `3.0.0` noted as aligned with PBMS Gen2 capabilities)
- Keycloak (OIDC client provisioning via `keycloak-init`)
- Redis (bundled within the consolidated chart)

## Notes for synthesis

- The naming confusion between `openg2p-bridge` and `openg2p-g2p-bridge` is flagged prominently in the source as a known operator pain point — worth surfacing in any entity page for G2P Bridge.
- The shift from MOSIP Keymanager to Partner Manager for key resolution (between `1.0.0` and `develop`) is a significant architectural change in the security model; the `develop` behaviour is not yet in a frozen release as of the source date (01-Jul-2026), so the entity page should note both states.
- Legacy versions `2.0.0` and `1.1.0` have empty rows in the table — no content, runtime images, or dates provided.
- The source does not explain why the consolidation from seven repos to one happened or what the seven repos were — a gap worth tracking.
