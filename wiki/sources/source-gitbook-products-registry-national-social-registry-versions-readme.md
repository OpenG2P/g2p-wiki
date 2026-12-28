---
title: Versions – National Social Registry
type: source
slug: source-gitbook-products-registry-national-social-registry-versions-readme
sources:
  - gitbook/products/registry/national-social-registry/versions/README.md
related: []
tags:
  - nsr
  - versioning
  - helm
  - docker
  - national-social-registry
  - registry
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: f0a7015a716c24032bb4ca612646a23d4c221dd72b04041d7f27429277abb7c0
source_urls:
  - 'https://docs.openg2p.org/products/registry/national-social-registry/versions'
---
## Origin

GitBook documentation page at `gitbook/products/registry/national-social-registry/versions/README.md`, under the National Social Registry product section of the OpenG2P documentation.

## Summary

This page documents the versioning scheme for the National Social Registry (NSR), which publishes its own Helm chart (`openg2p-nsr`) and Docker images on Docker Hub under the `openg2p/openg2p-nsr-<name>` namespace. NSR maintains two independent version lines: its own wrapper chart and images (locked together and stamped by CI on every commit), and the underlying Registry Platform version (pinned deliberately via `RP_VERSION` in Dockerfiles and the chart dependency). The full changelog is published at `openg2p.github.io/versions/national-social-registry/CHANGELOG.html`, with all OpenG2P component versions indexed at `openg2p.github.io/versions`.

## Key claims

- The NSR publishes a Helm chart named `openg2p-nsr` hosted on `openg2p-helm` (at `openg2p.github.io/openg2p-helm`).
- Docker images are published to Docker Hub under `openg2p/openg2p-nsr-<name>`.
- Every image and the chart built from the same commit carry the same version number.
- A chart version uniquely identifies which Docker images it deploys.
- NSR has two independent version lines: the NSR wrapper chart+images, and the Registry Platform (`openg2p-registry` chart and images).
- The Registry Platform version is pinned deliberately — changed as a deliberate pair in `RP_VERSION` (each Dockerfile) and the chart dependency — not bumped automatically.
- The Registry Platform has its own separate changelog at `openg2p.github.io/versions/registry-platform/CHANGELOG.html`.
- Earlier develop builds and release candidates are catalogued at `openg2p.github.io/openg2p-packaging/national-social-registry/CHANGELOG`.
- Versioning strategy details are documented in a separate page: `releases/helm-docker-versioning-and-ci/README.md`.

## Terminology introduced

- **NSR wrapper chart** — the `openg2p-nsr` Helm chart that packages the National Social Registry, distinct from the underlying Registry Platform chart it extends.
- **Registry Platform version** — the version of `openg2p-registry` (the shared registry platform chart and images) that NSR builds upon; tracked separately from NSR's own version.
- **RP_VERSION** — the environment variable/build arg in each NSR Dockerfile used to pin the Registry Platform version dependency.
- **openg2p-helm** — the Helm chart repository hosting OpenG2P charts, served at `openg2p.github.io/openg2p-helm`.

## Cross-references

- National Social Registry (NSR) — the product this versioning page describes.
- Registry Platform (`openg2p-registry`) — the underlying platform chart that NSR extends.
- Helm & Docker Versioning Strategy and CI — the cross-cutting versioning strategy document referenced for how versions are derived, frozen, and promoted.
- `openg2p-helm` — the Helm chart repository where `openg2p-nsr` is published.
- Docker Hub `openg2p/openg2p-nsr-<name>` — the Docker image registry for NSR images.

## Notes for synthesis

- The existence of two independent version lines (NSR vs Registry Platform) is architecturally significant and should be surfaced in any entity page for NSR — consumers need to know that upgrading NSR and upgrading the Registry Platform are separate operations with separate changelogs.
- The `RP_VERSION` pinning mechanism is a design decision worth capturing: it means NSR does not automatically follow Registry Platform updates, reducing risk of unintended breakage.
- No specific version numbers are cited in this page; it is entirely about the versioning structure and where to find changelogs, not about what changed in any release.
- The page references `releases/helm-docker-versioning-and-ci/README.md` for strategy details — that document should be ingested to fully understand the CI promotion workflow.
