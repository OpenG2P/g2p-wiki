---
title: SPAR Versions
type: source
slug: source-gitbook-spar-versions
sources:
  - gitbook/spar/versions.md
related: []
tags:
  - spar
  - versioning
  - helm
  - deployment
  - changelog
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 38cfb4435ce1657a8f66fe307224aef022b88281559a35e3e0213eba5239b742
source_urls:
  - https://docs.openg2p.org/products/spar/versions
---
## Origin

GitBook page at `gitbook/spar/versions.md` documenting the SPAR release history across two chart lines.

## Summary

This page documents the version history of SPAR across two distinct and incompatible Helm chart lines: the current `openg2p-spar` chart and the legacy `spar` chart. The changelog for `openg2p-spar` starts at 1.1.0 (19-Jul-2026); earlier builds are listed manually. The current chart bundles two Docker images — `openg2p-spar-mapper-partner-api` and `openg2p-spar-bene-portal-api` — that carry the same version as the chart. A critical migration occurred between `openg2p-spar` 1.0.0 (which used MOSIP Keymanager for partner signature verification) and the develop line (which replaced Keymanager with the Partner Manager service). The legacy `spar` 2.0.0 introduced a major architectural rename: `spar-mapper-api` became `spar-partner-api` and `spar-self-service-api` became `spar-bene-portal-api`.

## Key claims

- The current chart is `openg2p-spar` (Rancher display name: "OpenG2P SPAR"); the legacy chart is named `spar`. Both use the same Docker images, so the chart name is the only distinguishing factor — they are not compatible.
- The `openg2p-spar` Helm chart and its two Docker images (`openg2p-spar-mapper-partner-api`, `openg2p-spar-bene-portal-api`) always carry the same version number.
- `openg2p-spar` 1.0.0 (27-Jun-2026) verifies partner signatures via MOSIP Keymanager; authentication uses a Keycloak `openg2p-spar` OIDC client in the `staff` realm.
- The `develop` build (0.0.0-develop.26, 01-Jul-2026) replaces MOSIP Keymanager with the Partner Manager (PM) service (`openg2p-fastapi-common` `PartnerMgmtKeyStore`) for partner signature verification; partner signature verification is ON by default.
- The G2P Bridge chart onboards `PARTNER_G2P_BRIDGE` in Partner Manager so that signed Bridge→SPAR resolve requests verify automatically.
- Legacy `spar` 2.0.0 (17-Apr-2026) is incompatible with previous legacy versions and introduced the rename from `spar-mapper-api`/`spar-self-service-api` to `spar-partner-api`/`spar-bene-portal-api`, aligned with OpenG2P Architecture conventions.
- Legacy `spar` 2.0.0 rationalized DFSP models to three: BANK, BRANCH, and WALLET-PROVIDER.
- For new installs, use `openg2p-spar`; the legacy `spar` chart should not be used.
- The full changelog from 1.1.0 onwards is at `https://openg2p.github.io/versions/spar/CHANGELOG.html`.
- All OpenG2P component versions are indexed at `https://openg2p.github.io/versions/`.

## Terminology introduced

- **`openg2p-spar`** — the current, consolidated Helm chart for SPAR (Rancher label: "OpenG2P SPAR").
- **`spar`** — the legacy Helm chart name, predating chart consolidation; not compatible with `openg2p-spar`.
- **`openg2p-spar-mapper-partner-api`** — Docker image for the SPAR mapper/partner API service.
- **`openg2p-spar-bene-portal-api`** — Docker image for the SPAR beneficiary portal API service (replacement for the former `spar-self-service-api`).
- **Partner Manager (PM)** — the service that now holds partner public keys and against which SPAR verifies partner signatures in the develop line; replaces MOSIP Keymanager.
- **`PartnerMgmtKeyStore`** — the `openg2p-fastapi-common` class providing Partner Manager-based key verification.
- **DFSP models** — Financial Service Provider abstraction models; rationalized in spar 2.0.0 to BANK, BRANCH, and WALLET-PROVIDER.

## Cross-references

- SPAR (the Social Payment Account Registry module)
- Partner Manager service
- MOSIP Keymanager (used in `openg2p-spar` 1.0.0, replaced in develop line)
- G2P Bridge (uses `PARTNER_G2P_BRIDGE` partner entry in PM to authenticate against SPAR)
- `openg2p-fastapi-common` (provides `PartnerMgmtKeyStore`)
- Helm & Docker Versioning Strategy and CI (linked as `../releases/helm-docker-versioning-and-ci/README.md`)
- Keycloak (`staff` realm, `openg2p-spar` OIDC client)

## Notes for synthesis

- The switch from MOSIP Keymanager to Partner Manager for signature verification between 1.0.0 and develop is architecturally significant: entity pages for SPAR and for MOSIP integration should note that Keymanager dependency was removed in the develop line.
- The chart rename (`spar` → `openg2p-spar`) and service rename (`spar-mapper-api` → `spar-partner-api`, `spar-self-service-api` → `spar-bene-portal-api`) are likely to cause confusion in deployment documentation — synthesis should flag this wherever the old names appear.
- The legacy `spar` 1.1.0 and 1.0.0 entries have no content in the source table (empty runtime and contents fields) — historical context for those versions is unavailable from this source.

## Links in the source

- [OpenG2P/spar/tree/develop](https://github.com/OpenG2P/spar/tree/develop)
- [OpenG2P/spar/tree/1.0.0](https://github.com/OpenG2P/spar/tree/1.0.0)
- [OpenG2P/openg2p-spar-deployment/tree/2.0.0](https://github.com/OpenG2P/openg2p-spar-deployment/tree/2.0.0)
