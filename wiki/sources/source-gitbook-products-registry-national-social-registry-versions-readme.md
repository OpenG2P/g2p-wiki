---
title: 'National Social Registry: Versions README'
type: source
slug: source-gitbook-products-registry-national-social-registry-versions-readme
sources:
  - gitbook/products/registry/national-social-registry/versions/README.md
related: []
tags:
  - registry
  - nsr
  - versioning
  - helm
  - docker
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 539333cd779bf6ff85e7a016c1031c39e26a030776d5cd598f9e9585b77ab383
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/national-social-registry/versions
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry/versions/README.md`, covering how National Social Registry Docker images and Helm chart versions are tracked and published.

## Summary

The National Social Registry (NSR) publishes Docker images and a Helm chart (`openg2p-nsr`) where every artifact from a given commit carries the same version, derived from git by the central CI pipeline. The canonical changelog is hosted at `openg2p.github.io/versions/national-social-registry/CHANGELOG.html` and is generated on every publish — versions are not listed in the GitBook site itself. The NSR maintains two independent version lines: its own wrapper chart and images (locked together), and the underlying Registry Platform version (pinned via `RP_VERSION` in each Dockerfile and the chart dependency). Historical develop builds and release candidates from earlier GitLab and GitHub periods remain in their original catalogues and were not migrated.

## Key claims

- Every NSR Docker image and the Helm chart built from the same commit share an identical version string, stamped by CI.
- The authoritative changelog is `openg2p.github.io/versions/national-social-registry/CHANGELOG.html`; all OpenG2P component changelogs are indexed at `openg2p.github.io/versions/`.
- The Helm chart is named `openg2p-nsr` and is published to `openg2p.github.io/openg2p-helm`.
- Docker images are published to Docker Hub under the `openg2p/openg2p-nsr-<name>` namespace.
- NSR version and Registry Platform version move independently; the platform version is pinned deliberately via `RP_VERSION` in each Dockerfile and the chart dependency.
- Org-wide versioning strategy is documented in the "Helm & Docker Versioning Strategy and CI" page at `docs.openg2p.org`.
- Only released versions (`N.N.N`) were migrated to the current GitHub catalogue; develop builds and release candidates from the GitLab period remain in the GitLab catalogue (`openg2p.gitlab.io/versions/registry-national-social-registry/CHANGELOG.html`).
- Pre-GitLab develop builds and release candidates remain in the previous GitHub catalogue at `openg2p.github.io/openg2p-packaging/national-social-registry/CHANGELOG`.

## Terminology introduced

- **NSR** — National Social Registry; the specific registry deployment this versioning page covers.
- **Registry Platform version** — the version of the upstream `openg2p-registry` chart and images that NSR extends, tracked separately from the NSR's own version.
- **`RP_VERSION`** — the environment variable / Dockerfile argument used to pin the Registry Platform dependency version inside NSR images.
- **`openg2p-nsr`** — the Helm chart name for the National Social Registry.
- **GitLab period** — a historical phase when NSR artifacts were published via GitLab CI; develop builds from that era remain in the GitLab catalogue and were not migrated.

## Cross-references

- Registry Platform (the upstream chart and images NSR extends)
- `openg2p-helm` chart repository (hosts the `openg2p-nsr` chart)
- Helm & Docker Versioning Strategy and CI (org-wide versioning documentation)
- OpenG2P versions index at `openg2p.github.io/versions/`

## Notes for synthesis

- This page contains no version numbers itself — it explicitly defers to the generated changelog. Entity pages for NSR should not embed version numbers but should point at the changelog URL.
- The two-version-line design (NSR wrapper vs. Registry Platform) is architecturally significant: NSR is a composition layer on top of a shared registry platform, not a standalone product. This distinction should be captured in any entity page for NSR.
- The migration history (GitLab → GitHub) means older develop/RC builds exist in two separate external catalogues and are intentionally not consolidated. Any tooling that needs to enumerate all historical builds must query all three catalogues.
