---
title: Registry Platform — Versions overview
type: source
slug: source-gitbook-products-registry-registry-versions-readme
sources:
  - gitbook/products/registry/registry/versions/README.md
related: []
tags:
  - registry
  - versioning
  - helm
  - docker
  - changelog
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 502e6768c8856d30dbed74c191bf43557cf2036f52a53ce5c7fc62a1f68d998b
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/versions'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/versions/README.md`, part of the OpenG2P Registry product section.

## Summary

This page serves as the canonical entry point for locating Registry Platform release artefacts and their version history. It describes two published artefacts — an `openg2p-registry` Helm chart (hosted on `openg2p.github.io/openg2p-helm`) and Docker images on Docker Hub under `openg2p/openg2p-registry-<name>` — and states that chart version and image versions are always kept in sync. The machine-readable changelog begins at version 1.2.0 and is hosted at `openg2p.github.io/versions/registry-platform/CHANGELOG.html`. Older releases (1.1.0, 1.0.0, and the legacy `Registry 4.x` chart line) have individual release-note pages linked from this page. The page also cross-references two sibling documents: the Extension guide (for how domain registries customise the platform artefacts) and the Helm & Docker Versioning Strategy and CI guide (for how versions are derived, frozen, and promoted).

## Key claims

- The Registry Platform publishes both a Helm chart (`openg2p-registry`) and Docker images; every image and chart built from a commit carry the same version string.
- Helm chart is distributed via `openg2p.github.io/openg2p-helm`; Docker images via Docker Hub under the `openg2p/openg2p-registry-<name>` namespace.
- All OpenG2P component versions (not just Registry) are indexed at `openg2p.github.io/versions/`.
- The structured changelog starts at 1.2.0; earlier releases are covered by individual release-note pages.
- The last two legacy chart releases before the "Registry Platform" branding were Registry 4.0.0 (17-Apr-2026) and Registry 4.1.0 (08-May-2026).
- Registry Platform 1.0.0 shipped 19-Jun-2026; Registry Platform 1.1.0 shipped 06-Jul-2026.
- Develop builds and release candidates from earlier periods are listed in a separate earlier catalogue at `openg2p.github.io/openg2p-packaging/registry-platform/CHANGELOG`.

## Terminology introduced

- **Registry Platform** — the current branding for the OpenG2P registry artefact set (chart + images), distinct from the earlier "Registry" legacy chart line.
- **openg2p-registry** — the name of the Helm chart for the Registry Platform.
- **Legacy chart** — the pre-1.0.0 chart line versioned as `Registry 4.x`, superseded by the Registry Platform chart.

## Cross-references

- Registry Platform Extension guide (how domain registries extend platform artefacts)
- Helm & Docker Versioning Strategy and CI (how versions are derived, frozen, and promoted)
- openg2p-helm Helm repository
- openg2p-packaging earlier catalogue

## Notes for synthesis

- The page does not describe what the Registry Platform actually does — it is purely a navigation/versioning index. Synthesis passes building an entity page for the Registry should not rely on this page for functional description.
- The version naming shift from "Registry 4.x" to "Registry Platform 1.x" may be worth flagging in an entity page as a potential source of confusion for operators familiar with the older naming.
- No semantic versioning policy is stated here; the versioning strategy detail lives in the linked Helm & Docker Versioning Strategy and CI page.
