---
title: Registry Platform and Helm Chart Versions
type: source
slug: source-gitbook-products-registry-registry-versions-readme
sources:
  - gitbook/products/registry/registry/versions/README.md
related:
  - entity-registry-platform
  - entity-farmer-registry
  - entity-openg2p-helm
tags:
  - registry
  - versioning
  - helm
  - release-history
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: b708ed052e740177d5fe69491564b53da83e0348a54fd236e184adea0b1dc82a
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/versions'
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/README.md`, tracking platform source and Helm chart release history for the OpenG2P Registry Gen 2 product line.

## Summary

The source documents two parallel version tracks for the OpenG2P Registry: the `registry-platform` source repository and the `openg2p-registry` Helm chart. The platform's versioning is defined by tagged refs on the `registry-platform` repository; manifestations (Docker images, Helm charts) build on top of those tagged platform refs. As of July 2026, the `develop` branch (last modified 08-Jul-2026) is the latest running version, with `v1.1.0` (06-Jul-2026) and `v1.0.0` (19-Jun-2026) as tagged releases. On the Helm chart side, three versions are tracked: `4.0.0` (first Gen 2 release, stable, manifesting the Farmer Registry), `4.1.0`, and `4.2.0-develop` (in progress, adds AWE components). The source also records a governance convention: `develop` is always the first row in the version table; new tagged rows are added only when a three-part `N.N.N` version is cut.

## Key claims

- The version of the `registry-platform` repository IS the platform version; Docker images and Helm charts are built on top of tagged platform refs.
- `develop` branch was last modified 08-Jul-2026 and is the latest running version.
- `v1.1.0` (06-Jul-2026) is the latest tagged release; key additions over v1.0.0 include AWE integration, document handling refactor, Staff Portal CSRF/CSP security hardening, Partner Management repointing to commons-services, reference data / data policy work, intake form enhancements, and a `BaseRepository` generics approach for record-level access.
- `v1.0.0` (19-Jun-2026) is the first tagged release of the consolidated platform repository, replacing the deprecated `openg2p-registry-gen2` split repos.
- Helm chart `4.0.0` is the first Gen 2 release (21-Apr-2026), manifesting the Farmer Registry via extension-supplied domain models; it is stable.
- Helm chart `4.2.0-develop` adds `openg2p-awe:develop` and `openg2p-awe-ui:develop` components to the 4.1.0 component set.
- The `openg2p-registry-gen2-deployment` repository hosts the Helm chart; component Docker images are published to Docker Hub under the `openg2p/` org.
- Governance rule: running rows (`develop`, active support line) have their Last Modified date updated continuously; tagged rows carry the date of their tag.

## Terminology introduced

- **registry-platform** — the consolidated monorepo that defines the platform version; replaces the deprecated `openg2p-registry-gen2` split repos.
- **manifestation** — a deployment-specific build (Docker image + Helm chart) that pins to a tagged `registry-platform` ref and supplies domain models via an extensions repository.
- **AWE** — a component added in v1.1.0 / Helm 4.2.0-develop; provides task list UI, assignee tracking, and pre-approve hook functionality (Automated Workflow Engine, implied by context).
- **openg2p-registry** — the name of the Helm chart for Registry Gen 2.
- **openg2p-registry-gen2-deployment** — the repository hosting the Helm chart releases.
- **`@openg2p/registry-widgets`** — an NPM package versioned alongside the platform (at `1.1.4-dev.2` in v1.1.0).

## Cross-references

- registry-platform repository (GitHub: OpenG2P/registry-platform)
- openg2p-registry-gen2-deployment repository (GitHub: OpenG2P/openg2p-registry-gen2-deployment)
- Farmer Registry (the first domain manifested by Gen 2, supplied via extensions repository)
- AWE (Automated Workflow Engine) — separate component added to Helm 4.2.0-develop
- Staff Portal (staff-portal-api, registry-staff-portal-ui Docker images)
- Partner Management (repointed to commons-services in v1.1.0)
- G2P Bridge (Partner Management seed auth aligned to its pattern in v1.1.0)
- MinIO (abstract client introduced in document handling refactor)
- Keycloak / IAM (cookie/permission refactor in v1.1.0 Staff Portal security work)

## Notes for synthesis

- The source confirms that `registry-platform` is the canonical version authority; entity pages for the registry should reflect this single-repo consolidation and note the deprecation of the prior split-repo structure.
- The Helm chart version table references deployment details for the current line at `_archive/deployment/helm-chart-4.x.md`, implying that detailed Helm values are archived rather than live — entity and source pages should not treat archive paths as canonical current references.
- The component list for Helm 4.1.0 is listed as "Same as 4.0.0" with a "Changes vs 4.0.0:" note but the change detail is absent in the source (empty cell) — this is a gap in the source itself, not an invention.
- AWE appears in both the platform v1.1.0 notes and the Helm 4.2.0-develop component list, suggesting it is a distinct service with its own images; the entity page for AWE should note this versioning relationship.
