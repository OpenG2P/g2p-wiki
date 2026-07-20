---
title: OpenG2P Helm Chart Repository
type: entity
slug: entity-openg2p-helm
commit_sha: 879427bf021db1424c145851998f35bc35d57baf
sources:
  - raw/repos/openg2p-helm/README.md
related: []
tags:
  - deployment
  - helm
  - charts
  - infrastructure
  - publishing
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-helm/blob/879427bf021db1424c145851998f35bc35d57baf/README.md
---
## Purpose

`openg2p-helm` is a **publish-only Helm chart repository** for the OpenG2P platform. It does not contain chart source code — all chart definitions live in their respective module repositories. This repo serves exclusively as the distribution endpoint: the `gh-pages` branch is hosted via GitHub Pages as a standard Helm repository index, allowing operators to `helm repo add openg2p <url>` and install any OpenG2P component. Every other branch is discontinued; the repository's sole function is to host the packaged artefacts and the `index.yaml` catalogue.

## Public surface

The repository presents a Helm HTTP repository surface, not an API. Consumers interact with it through the Helm CLI:

- `helm repo add` points at the GitHub Pages URL for this repository
- `helm search repo` queries the `index.yaml` served from `gh-pages`
- `helm install` / `helm upgrade` fetches `.tgz` chart packages from the same endpoint

The chart catalogue and available versions are fully described by the `index.yaml` on the `gh-pages` branch. There is no REST API, no authentication, and no write surface exposed to end users — the repository is read-only from a consumer perspective.

## Data model

Not applicable. This repository holds no application data model. Its filesystem on `gh-pages` is the artefact store: one `index.yaml` Helm repository index and a flat collection of versioned `.tgz` chart archives, one per chart version. The `index.yaml` is authoritative for what is published and at what version.

## Rationale

Using GitHub Pages as a Helm repository is a zero-infrastructure distribution strategy: no dedicated chart registry (Harbor, ChartMuseum, OCI registry) needs to be operated. The trade-off is that publishing is a git push to `gh-pages` rather than a `helm push` to a registry API, which requires a CI step in each module repo to package and commit the chart artefact here. The strict separation between source (module repos) and distribution (this repo) keeps the chart registry independent of any individual module's release cadence. Sources are silent on the full rationale; this inference is based on the README and standard Helm/GitHub Pages patterns.

## State and lifecycle

Not applicable. The repository carries no lifecycle state beyond git history. A chart version is "published" when its `.tgz` appears in `gh-pages` and the `index.yaml` is updated to reference it; there is no staging or approval state within this repository.

## Dependencies

**Internal:**  All OpenG2P module and product repositories that produce Helm charts — they are the upstream sources for the packaged `.tgz` artefacts committed here. Named modules are not enumerable from the available source files; the `gh-pages` `index.yaml` is the authoritative list.

**External:**
- GitHub Pages — serves the `gh-pages` branch as an HTTPS endpoint
- Helm CLI (consumer-side) — the only tool that meaningfully interacts with the published content

## Cross-layer flows

No flow pages exist yet. The relevant flow is the chart packaging and publish flow: each module's CI builds the Helm chart, packages it, and commits the artefact to this repository's `gh-pages` branch — no flow page exists yet.

## Deployment shape

This repository *is* the deployment artefact store; it does not itself get deployed. The `gh-pages` branch is the single active surface, served by GitHub Pages at the repository's Pages URL. There are no containers, data stores, or runtime services associated with this repository.

## Where to read deeper

- `raw/repos/openg2p-helm/README.md` — confirms publish-only purpose and `gh-pages` as the only active branch
- `gh-pages` branch `index.yaml` (not captured in structural ingest) — authoritative list of all published charts and their versions
- Individual module repositories under `github.com/openg2p` — source of all chart definitions and packaging CI
