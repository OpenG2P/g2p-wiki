---
title: 'G2P Bridge: Versions'
type: source
slug: source-gitbook-g2p-bridge-versions
sources:
  - gitbook/g2p-bridge/versions.md
related: []
tags:
  - g2p-bridge
  - versioning
  - helm
  - changelog
  - deployment
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9cb67f59f64d064cffde219fcf941de0a34930678257df040738475698b60bd1
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/versions
---
## Origin

GitBook page at `gitbook/g2p-bridge/versions.md`, part of the G2P Bridge documentation section.

## Summary

This page catalogues every released version of the G2P Bridge Helm chart and its Docker images, including a critical naming distinction between the current `openg2p-bridge` chart and the incompatible legacy `openg2p-g2p-bridge` chart. The formal changelog begins at 1.1.0 (18 Jul 2026); earlier builds are listed inline. Version 1.0.0 (26 Jun 2026) was a major consolidation that merged seven repositories into one (`g2p-bridge`) and produced a single unified Helm chart. The rolling `develop` build (0.0.0-develop.41, 01 Jul 2026) introduced Partner Manager–based signature verification, replacing the MOSIP Keymanager dependency present in 1.0.0. All chart and image versions move in lockstep; versioning strategy is documented in the Helm & Docker Versioning Strategy and CI guide.

## Key claims

- The current Helm chart is `openg2p-bridge` (Rancher display name: "OpenG2P Bridge"); the legacy chart is `openg2p-g2p-bridge` (Rancher: "OpenG2P G2P Bridge") — they differ by a single `g2p` in the name and are **not compatible**.
- Current chart images use the `openg2p-bridge-*` prefix; legacy chart images use `openg2p-g2p-bridge-*` (the extra `g2p`). This is the definitive distinguishing marker.
- The formal G2P Bridge changelog starts at version 1.1.0 (18 Jul 2026), hosted at `openg2p.github.io/versions/g2p-bridge/CHANGELOG.html`.
- G2P Bridge Connectors have a separate changelog at `openg2p.github.io/versions/g2p-bridge-connectors/CHANGELOG.html`; the Celery image pulls connectors by git ref at build time.
- Version 1.0.0 (26 Jun 2026) consolidated source from seven repositories into a single `g2p-bridge` repo and produced an incompatible single consolidated chart; it also introduced Keycloak client provisioning.
- In 1.0.0, Partner API authentication (inbound signature validation) is **disabled by default**; when enabled, it validates via **MOSIP Keymanager**.
- The `develop` build replaced MOSIP Keymanager with **Partner Manager (`PartnerMgmtKeyStore`)** for partner public-key fetching and enabled signature validation **by default** in the chart (secure-by-default).
- The `develop` build added: local `.p12` signing key (demo/inline/existing-secret modes), sanity smoke + e2e as a post-install hook, pre-upgrade DB password-sync hook, and fail-loud `migrate`.
- 1.0.0 introduced a single Celery Docker image run as either beat producer or worker via Helm configuration.
- The legacy `openg2p-g2p-bridge` 3.0.0 (17 Apr 2026) was itself a Helm consolidation (multiple charts into one, incompatible with previous legacy versions) and introduced the Adapter pattern for SPAR, support for cash-digital/physical/commodities/services, and warehouse/agent interfaces.
- The legacy line includes versions: 3.0.0, 2.0.0, 1.1.0, and 1.0.2 (06 Dec 2024). Note: legacy `openg2p-g2p-bridge` 1.1.0 is **not** the same as current `openg2p-bridge` 1.1.0 in the changelog.
- For any new installation, the documentation explicitly directs operators to use `openg2p-bridge`.
- All OpenG2P component versions are indexed at `openg2p.github.io/versions`.

## Terminology introduced

- **`openg2p-bridge`** — the current, consolidated G2P Bridge Helm chart (and its `openg2p-bridge-*` Docker images), introduced at 1.0.0.
- **`openg2p-g2p-bridge`** — the legacy G2P Bridge Helm chart line (and its `openg2p-g2p-bridge-*` Docker images, with the extra `g2p`); deprecated and incompatible with the current chart.
- **PartnerMgmtKeyStore** — a component in `openg2p-fastapi-common` that provides partner public-key lookup from the Partner Manager service, replacing the MOSIP Keymanager approach.
- **`PARTNER_G2P_BRIDGE`** — a named partner entry onboarded in Partner Manager as part of the Bridge's own identity; provisioned automatically by the chart's `pm-seed` Job in the develop build.
- **`pm-seed` Job** — a Helm chart Job that automatically onboards required partners (including `PARTNER_G2P_BRIDGE`) in Partner Manager during deployment.
- **`keycloak-init`** — a Helm chart init Job that provisions Keycloak clients, introduced in 1.0.0.

## Cross-references

- G2P Bridge (current chart: `openg2p-bridge`)
- G2P Bridge Connectors (`g2p-bridge-connectors` repository)
- Partner Manager service (OpenG2P component; replaces MOSIP Keymanager for key lookup in develop builds)
- MOSIP Keymanager (external dependency, used in 1.0.0 for partner signature validation; removed in develop build)
- SPAR (referenced via Adapter pattern introduced in legacy 3.0.0)
- PBMS Gen2 (referenced as a capability alignment point for legacy 3.0.0)
- Helm & Docker Versioning Strategy and CI (linked doc explaining how versions are derived)
- Keycloak (dependency added at 1.0.0 for client provisioning)

## Notes for synthesis

- The two-chart naming trap (`openg2p-bridge` vs `openg2p-g2p-bridge`) is a live operational hazard — the entity page for G2P Bridge should surface this prominently.
- The shift from MOSIP Keymanager to Partner Manager for key management represents a significant architectural dependency change between 1.0.0 and the develop/1.1.0+ line; the entity page should capture this as a state transition in the security model.
- The `develop` build's secure-by-default stance (signature validation on in the chart even though app-config default is off) is a nuance worth preserving in the entity page.
- Legacy versions 2.0.0 and 1.1.0 have no recorded contents in this source — the table rows are empty. This is a documentation gap.
- The seven-to-one repository consolidation at 1.0.0 is architecturally significant context for understanding the current repo structure.

## Links in the source

- [g2p-bridge-connectors](https://github.com/OpenG2P/g2p-bridge-connectors)
- [OpenG2P/g2p-bridge/tree/develop](https://github.com/OpenG2P/g2p-bridge/tree/develop)
- [OpenG2P/g2p-bridge/tree/v1.0.0](https://github.com/OpenG2P/g2p-bridge/tree/v1.0.0)
- [OpenG2P/openg2p-g2p-bridge-deployment/tree/3.0.0](https://github.com/OpenG2P/openg2p-g2p-bridge-deployment/tree/3.0.0)
