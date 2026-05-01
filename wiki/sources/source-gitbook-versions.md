---
title: "Social Registry / Registry: Versions"
type: source
slug: source-gitbook-versions
sources: [gitbook/products/registry/registry/social-registry/versions.md]
related: []
tags: [social-registry, registry, versions, helm, docker, release-history]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/versions.md`, documenting the release history of Social Registry (later renamed Registry) Helm packages and core Docker images.

## Summary

This source is a version catalogue for the Social Registry / Registry product, covering Helm chart releases from v1.2.0 (August 2024) through v2.0.7 (September 2025) and a forthcoming v2.1.0 and v3.0.0-develop, alongside matching Social Registry Core Docker image tags. Helm v2.0.0 was a major, incompatible packaging overhaul that consolidated DB, Kafka, and OpenSearch into a single shared instance and eliminated the need for a separate "part 2" installation. The product has been renamed from "Social Registry" to "Registry," and the core Docker image has been renamed twice: first from `openg2p-social-registry-odoo-package` to `openg2p-social-registry-core` (starting tag 1.4.1), and next to `openg2p-registry-core` (in the develop line), with the base image also switching from bitnami/odoo to library/odoo. The Docker tag series tracks functional milestones including ID Generator scaling (1.4.x), WebSub-based data sharing, document encryption, draft/publish workflow, GraphQL enhancements, and VC issuance improvements (1.5.x).

## Key claims

- Helm v2.0.0 introduced major incompatible changes from the 1.x series; 1.x charts cannot be easily upgraded to 2.x and a fresh install is required.
- Helm v2.0.0 deploys a single instance each of DB, Kafka, and OpenSearch wired across the whole Social Registry, replacing multiple separate instances in 1.x.
- Helm v3.0.0-develop introduces major breaking changes adapted for the new OpenG2P deployment model.
- The product name "Social Registry" has been renamed to "Registry"; the Helm chart section header changes accordingly starting from the 2.1.0 series.
- Docker image `openg2p-social-registry-odoo-package` is the legacy name; `openg2p-social-registry-core` is the canonical name from tag 1.4.1 onward.
- Docker image `openg2p-registry-core` is the upcoming name replacing `openg2p-social-registry-core`, with the base changed from bitnami/odoo to library/odoo.
- Docker 1.3.0 had a major reorganisation of modules that reduced the number of repos with no functional change.
- Docker 1.4.0 introduced important scaling upgrades for the ID Generator.
- Docker 1.5.0 added WebSub-based data sharing, document encryption, draft/publish for Social Registry, GraphQL enhancements, and VC issuance enhancements.
- Docker 1.5.3 introduced a security module for inactive session timeout, hiding DB parameters, and restricting debug mode from end users.
- Helm v1.2.2 moved Fayda ID Integration to production.
- Helm v2.1.0 (TBD) introduces Keymanager Keystore configuration supporting HSM or P12 storage, defaulting to P12 (earlier versions used softhsm).
- Helm v2.1.0 (TBD) upgrades ODK Central to v2025.2.1 and enables ODK sign-on with OIDC by default.
- Docker tag 1.2.3 is a known broken intermediate version that failed QA and should not be used.

## Terminology introduced

- **SR Core Version** — the Docker image version of the Social Registry Odoo application paired with a given Helm chart release.
- **openg2p-social-registry-odoo-package** — the legacy Docker Hub image name for the Social Registry core (used through 1.4.0).
- **openg2p-social-registry-core** — the renamed Docker Hub image name, used from 1.4.1 through 1.5.x.
- **openg2p-registry-core** — the next-generation Docker image name, introduced in the develop branch alongside the product rename to Registry.
- **background tasks chart** — a separate Helm sub-chart for background tasks used by the ID Generator, introduced in Helm v1.4.0.
- **Draft publish** — a workflow feature for Social Registry records introduced in Docker 1.5.0.
- **WebSub-based data share** — a publish/subscribe data-sharing mechanism implemented in Docker 1.5.0.

## Cross-references

- Social Registry / Registry (the core OpenG2P product being versioned)
- openg2p-social-registry-deployment (GitHub deployment repository hosting the Helm charts)
- openg2p-packaging (GitHub repository hosting package manifests for each Docker tag)
- ODK Central (integrated data collection tool; version tracked per Helm release)
- ID Generator (scaling changes tracked across 1.4.x Docker releases)
- Keymanager (key storage configuration introduced in Helm 2.1.0)
- MOSIP / Fayda ID (identity integration moved to production in Helm 1.2.2)
- OpenSearch, Kafka (infrastructure components consolidated in Helm 2.0.0)

## Notes for synthesis

- Several Helm 2.1.0 cells are marked "TBD" (link, Registry Core Version, Created On), indicating the release was not yet cut at the time this page was written; entity/comparison pages should treat 2.1.0 as announced but unreleased.
- The 3.0.0-develop entry references a separate page (`deployment/registry-helm-chart-3.x.x.md`) for full details of the new deployment model — that page should be ingested and linked.
- The rename from Social Registry to Registry is a branding and packaging change; the entity page should note both names and the cutover point (Helm 2.1.0 series / Docker openg2p-registry-core).
- Docker tag 1.5.5 is dated 17 June 2025, but 1.5.6 is dated 10 June 2025 — the ordering appears reversed in the source, which may be a documentation error; flag for review.
