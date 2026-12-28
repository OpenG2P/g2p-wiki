---
title: OpenG2P Helm Chart Repository
type: entity
slug: entity-openg2p-helm
commit_sha: c97dd24b58edd76441013c7fa57308076a0f424e
sources:
  - raw/repos/openg2p-helm/README.md
related: []
tags:
  - helm
  - deployment
  - infrastructure
  - charts
  - kubernetes
  - publishing
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-helm/blob/c97dd24b58edd76441013c7fa57308076a0f424e/README.md
input_hash: cd5511edd7d512cd734d0d19c3590ecb55387474b39000f58c3cedcebf6be941
---
## Purpose

`openg2p-helm` is the centralized Helm chart **publishing endpoint** for the entire OpenG2P stack. It does not contain chart source code — it is a distribution artefact repository. All Helm chart sources live inside their respective module repositories; packaged chart tarballs and a consolidated `index.yaml` are published here via GitHub Pages on the `gh-pages` branch. Any Kubernetes operator deploying OpenG2P adds this repository's GitHub Pages URL as a Helm repo (`helm repo add`), giving them access to every OpenG2P chart through a single URL.

## Public surface

The repository serves as a static Helm chart repository over HTTP (GitHub Pages). The surface is the GitHub Pages URL itself plus whatever `index.yaml` and `.tgz` chart packages are present on the `gh-pages` branch. The structural files available to this synthesis pass do not include the chart index or packaged charts — only the README and LICENSE. The actual chart catalog must be read directly from the `gh-pages` branch.

There is no API, no service, and no executable in this repository.

## Data model

Not applicable. This repository holds static files: a Helm `index.yaml` manifest and versioned chart tarballs. There is no database, no migrations, and no owned domain model.

## Rationale

The separation of chart **source** (living in each module's repo) from chart **distribution** (this repo) is a standard Helm pattern and a deliberate OpenG2P choice. Benefits:

- Each module team owns and versions their chart alongside their application code, keeping chart changes in context with the code change that necessitated them.
- A single distribution URL gives operators a stable `helm repo add` target regardless of how many modules exist or how they are organized internally.
- GitHub Pages hosting on `gh-pages` is zero-infrastructure: no chart museum service to operate, no S3 bucket to maintain, no auth layer.

The README explicitly notes that all branches other than `gh-pages` are discontinued, indicating the repository was originally structured differently and was later simplified to its current pure-publishing role.

## State and lifecycle

Not applicable — this repository is a static artifact store, not a stateful service.

## Dependencies

- **GitHub Pages** — the hosting mechanism; the repository is served as a static site from the `gh-pages` branch.
- **Individual module repositories** — each publishes its chart here as part of its own release pipeline. The sources of truth for chart values, templates, and versioning live in those repos, not here.

The structural files do not reveal which CI system or tooling (GitHub Actions, scripts) drives the publish step. That logic lives in each module's repository.

## Cross-layer flows

- OpenG2P module release → package chart → publish to this repo — no flow page exists yet.

## Deployment shape

This repository **is** the deployment artifact, not something that gets deployed itself. It runs as a GitHub Pages static site. Operators interact with it exclusively via the Helm CLI:

```
helm repo add openg2p <github-pages-url>
helm repo update
helm install <release> openg2p/<chart-name>
```

No containers, no Kubernetes workloads, no config surface beyond the chart tarballs and their `values.yaml` defaults.

## Where to read deeper

- [`raw/repos/openg2p-helm/README.md`](https://github.com/OpenG2P/openg2p-helm/blob/gh-pages/README.md) — the only prose source; confirms publishing-only role and gh-pages branch convention.
- The `gh-pages` branch of `github.com/OpenG2P/openg2p-helm` — contains the live `index.yaml` and all packaged chart `.tgz` files; this is the authoritative catalog of published charts and versions.
- Individual module repositories — the canonical location for chart source templates, `Chart.yaml`, and `values.yaml` for each chart.
