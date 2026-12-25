---
title: OpenG2P Published Helm Charts
type: entity
slug: entity-openg2p-helm
commit_sha: e67c2860be2da4f74eac2ff143362b2d5d6709bc
sources:
  - raw/repos/openg2p-helm/README.md
related: []
tags:
  - helm
  - deployment
  - kubernetes
  - infrastructure
  - distribution
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-helm/blob/e67c2860be2da4f74eac2ff143362b2d5d6709bc/README.md
input_hash: 60a5855b7d8d8d80c03c3650731336142af00a2933561d55710f6a0965b671ee
---
## Purpose

`openg2p-helm` is the **published Helm chart registry** for the OpenG2P platform — a GitHub Pages–hosted repository that acts as the distribution point for Kubernetes deployment artifacts. It does not contain chart source code; it is a downstream publishing target. Operators add this repository to their Helm client (`helm repo add openg2p https://openg2p.github.io/openg2p-helm`) and install charts from it. The source code for every chart lives in the respective OpenG2P module repository; CI/CD pipelines in those repos package and push versioned `.tgz` chart bundles here, regenerating the central `index.yaml`.

## Public surface

This is a static Helm chart repository, not a service API. Its public surface is the HTTP endpoint served by GitHub Pages on the `gh-pages` branch:

- `index.yaml` — the Helm repository catalog listing every available chart, all published versions, and their checksums. This is what `helm repo update` fetches.
- Packaged chart archives (`.tgz`) — one per chart version, downloaded when operators run `helm install` or `helm upgrade`.

No authentication; the repository is public. Operators interact with it via the standard Helm CLI, not via any OpenG2P-specific tooling.

## Data model

No application data model. The only persistent structure is the Helm repository index (`index.yaml`) and the chart archive files. The `index.yaml` acts as an append-only manifest: each entry records chart name, app version, chart version, description, URL, and digest. The authoritative layout is the GitHub Pages branch itself; no migration files exist.

## Rationale

Separating the **publishing artifact** from the **chart source** is a standard Helm community pattern. It allows:

- Chart source to evolve with each module's own release cadence, in that module's repo.
- Operators to consume charts via a stable, versioned registry URL without needing to clone any module repo.
- GitHub Pages to serve as a zero-cost, CDN-backed, unauthenticated Helm registry without running a dedicated ChartMuseum or OCI registry.

The `gh-pages` branch being the only active branch confirms the repo is treated as a build artifact store, not a source tree. All other branches are explicitly discontinued per the README.

## State and lifecycle

Not applicable — this repository holds static distribution artifacts, not application state. Chart versions are immutable once published; updates appear as new versions in `index.yaml`.

## Dependencies

- **GitHub Pages** — serves the static files as an HTTP endpoint.
- **Helm CLI (client-side)** — operators must have Helm 3.x to consume this registry.
- **Individual OpenG2P module repositories** — the actual chart sources and the CI pipelines that publish here. The registry is an empty container without them.

## Cross-layer flows

Helm-based deployment of OpenG2P services — no flow page exists yet.

## Deployment shape

The repository itself is the deployment: a single GitHub Pages site serving static files from the `gh-pages` branch. No running services, no databases, no config surface. Operators interact with it entirely through the Helm CLI.

## Where to read deeper

- [`raw/repos/openg2p-helm/README.md`](https://github.com/OpenG2P/openg2p-helm/blob/gh-pages/README.md) — the full (brief) description of the repository's purpose.
- The `gh-pages` branch of `github.com/OpenG2P/openg2p-helm` — the live `index.yaml` listing all published charts and versions. Not captured in the structural file extract; must be fetched directly.
- Individual module repositories (e.g., `openg2p-social-registry`, `openg2p-pbms`) — the chart source directories and the CI workflows that drive publishing.
