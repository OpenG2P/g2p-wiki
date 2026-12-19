---
title: OpenG2P Helm Charts Repository
type: entity
slug: entity-openg2p-helm
commit_sha: 217fc890ed215035819ea29616c435f55868a7a5
sources:
  - raw/repos/openg2p-helm/README.md
related: []
tags:
  - helm
  - deployment
  - charts
  - distribution
  - github-pages
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-helm/blob/217fc890ed215035819ea29616c435f55868a7a5/README.md
input_hash: ce7f6d16b573c65ce61762f2e1519ad5406161a036da1056708054d67dafd66a
---
## Purpose

`openg2p-helm` is a **publication-only** Helm chart repository for the OpenG2P platform. It does not contain chart source code; it is the aggregated distribution point where packaged `.tgz` chart artifacts and a `index.yaml` chart index are served via GitHub Pages. Operators and CI pipelines add `https://openg2p.github.io/openg2p-helm` as a Helm repository and pull charts from it. All chart authoring happens in the respective module repositories; this repo is the final delivery surface.

## Public surface

This repository has no API, no endpoints, and no running service. Its surface is the GitHub Pages-hosted Helm chart index at the `gh-pages` branch root: an `index.yaml` consumed by `helm repo add / helm repo update`, and versioned `.tgz` bundles for each chart. Consumers interact with it entirely through the Helm CLI, not HTTP directly.

## Data model

No application data model — this is a static file repository. The logical content is:
- **`index.yaml`** — the Helm chart index; lists every available chart name, version, and download URL.
- **Chart archives** (`.tgz`) — one file per chart release, named `<chart>-<version>.tgz`.

The repository maintains no relational data; versioning is implicit in the file naming convention and the `index.yaml` manifest.

## Rationale

The separation of publication repository from source repositories is a standard Helm chart distribution pattern using GitHub Pages as a free, low-friction CDN. By keeping the `gh-pages` branch as the sole active branch and treating all other branches as discontinued, the project enforces a clean write-once-publish model: no source code or pull-request history pollutes the distribution channel, and consumers always point at a stable URL regardless of how individual module repos are restructured. Sources are silent on when this pattern was adopted; confidence is set low.

## State and lifecycle

Not applicable — this entity carries no application lifecycle state. Chart versions are immutable once published (a given `<chart>-<version>.tgz` is never replaced); version increments are the only change mechanism.

## Dependencies

- **GitHub Pages** — the hosting platform; the `gh-pages` branch is served directly.
- **All OpenG2P module repositories** — each module that produces a Helm chart publishes the packaged artifact here as part of its release pipeline. The specific modules are not enumerated in the available sources.

## Cross-layer flows

No flow pages exist yet that trace the chart release pipeline (module CI → package → publish to `gh-pages` → operator `helm install`) — no flow page exists yet.

## Deployment shape

This repository **is** the deployment artefact. It runs no containers and has no runtime. The GitHub Pages site on the `gh-pages` branch serves static files directly. Operators consume it with:

```
helm repo add openg2p https://openg2p.github.io/openg2p-helm
helm repo update
helm install <release> openg2p/<chart> --version <ver>
```

Chart source for each module lives in that module's own repository. See `raw/repos/openg2p-helm/README.md` for the official statement.

## Where to read deeper

- `raw/repos/openg2p-helm/README.md` — the authoritative one-paragraph description of this repo's purpose.
- The `gh-pages` branch of `github.com/OpenG2P/openg2p-helm` — contains the live `index.yaml` and all published chart archives; not mirrored in `raw/` at this commit.
- Individual module repos (e.g. `openg2p-deployment`, `openg2p-bridge`) — where chart `Chart.yaml`, `values.yaml`, and templates are authored.
