---
title: OpenG2P Charts
type: entity
slug: entity-charts
commit_sha: 1e1091b06159e0e95c2a918cebb284f718d0d079
sources:
  - raw/repos/charts/README.md
  - raw/repos/charts/LICENSE
related: []
tags:
  - deployment
  - infrastructure
  - helm
  - kubernetes
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: needs-review
source_urls:
  - >-
    https://github.com/OpenG2P/charts/blob/1e1091b06159e0e95c2a918cebb284f718d0d079/README.md
  - >-
    https://github.com/OpenG2P/charts/blob/1e1091b06159e0e95c2a918cebb284f718d0d079/LICENSE
---
## Purpose

The `openg2p/charts` repository is the central packaging and distribution point for deploying OpenG2P services to Kubernetes. The repository name, organizational placement, and MPL-2.0 license are the only structural signals present in the ingested files; the README is an unmodified GitLab template with no project-specific content. Based on naming convention and the OpenG2P deployment pattern (all services are containerised and deployed via Helm), this repository is expected to contain Helm chart definitions for the OpenG2P service portfolio. The specific charts it packages, versioning strategy, and chart repository hosting approach are not derivable from the current ingested content.

## Public surface

No machine-readable surface (chart index, `Chart.yaml` manifests, or CI release pipeline) was present in the ingested files. The expected surface for a Helm chart repository is a published chart index (typically `index.yaml`) and one subdirectory per chart, each containing `Chart.yaml`, `values.yaml`, and `templates/`. Whether this repository also acts as a Helm repo host (GitHub/GitLab Pages) or simply provides source charts consumed by a release pipeline is not known from the current source.

## Data model

Not applicable — chart repositories carry configuration templates, not application data models.

## Rationale

Sources are silent. The existence of a dedicated `charts` repository (rather than co-locating Helm charts inside each service repository) suggests a centralized deployment packaging strategy, but this is inferred from naming convention, not from source content. Confidence: needs-review.

## State and lifecycle

Not applicable — Helm charts are stateless packaging artefacts. Version lifecycle (chart versions tracking app versions, deprecation of old chart versions) would normally be visible in `Chart.yaml` and `CHANGELOG` files, neither of which was present in the ingested content.

## Dependencies

Unknown from current sources. Expected dependencies for an OpenG2P Helm chart repository:
- Kubernetes cluster (runtime target)
- Container registry hosting OpenG2P service images
- Potentially external Helm chart dependencies (Bitnami, Ingress-NGINX, cert-manager) declared in individual `Chart.yaml` files

## Cross-layer flows

No flow pages reference this repository directly. All OpenG2P service deployments nominally pass through chart definitions here — no flow page exists yet for the deployment provisioning flow.

## Deployment shape

This repository is itself a packaging artefact, not a running service. The deployment shape of services it packages is distributed across individual chart directories. No Dockerfile, docker-compose, or CI release configuration was present in the ingested files.

## Where to read deeper

The ingested files contain only a generic README and the MPL-2.0 license text — neither carries project-specific content. To understand the actual chart portfolio, read:
- `raw/repos/charts/` — chart subdirectories (not yet ingested at structural depth)
- Individual service repositories for the `values.yaml` defaults they expect their chart to expose
