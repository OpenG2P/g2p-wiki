---
title: OpenG2P Packaging
type: entity
slug: entity-openg2p-packaging
commit_sha: 6a27c78978fbc4f22c2599bb7d8ba94ed6c2986d
sources:
  - raw/repos/openg2p-packaging/README.md
related: []
tags:
  - packaging
  - docker
  - deployment
  - devops
  - shell
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-packaging/blob/6a27c78978fbc4f22c2599bb7d8ba94ed6c2986d/README.md
input_hash: 72263754333fd9db5719b496761e18efc6df827d72421b93cef69bae9ae200d2
---
## Purpose

`openg2p-packaging` is the distribution tooling repository for OpenG2P. It holds shell scripts that bundle the various OpenG2P components and implementation stacks into Docker images, together with installation instructions for deploying those images. It is not a runnable service — it is the assembly line that produces the deployable artefacts consumed by other deployment repositories (such as the Helm charts in `openg2p-deployment` and `openg2p-helm`). The repo sits at the boundary between source code and operations: it is the hand-off point where component versions are locked, combined, and packaged for distribution.

## Public surface

No HTTP API or event surface. The repo exposes shell scripts and packaging recipes. The authoritative listing of what gets packaged and how is in the scripts themselves — no machine-readable manifest was present in the provided structural files. Full detail lives in the OpenG2P documentation at docs.openg2p.org (referenced from README).

## Data model

Not applicable. This repository does not own a database or data schema. It produces Docker images, not persisted records.

## Rationale

Sources are silent on the rationale for isolating packaging into its own repository rather than co-locating scripts in each component repo. The separation is consistent with a polyrepo pattern where deployment concerns (image build, versioning, bundling) are kept orthogonal to application development concerns. However, no explicit design decision is documented in the provided structural files.

## State and lifecycle

Not applicable. The repository contains build scripts, not a stateful service. The lifecycle of a packaging run (fetch sources → build images → push to registry) is implicit in the shell scripts, which were not provided in the structural files.

## Dependencies

- **Internal**: depends on the component repositories it packages (specific set not visible from provided structural files).
- **External**: Docker (image build and push); a container registry (target not specified in provided files).
- **License**: MPL-2.0.

## Cross-layer flows

No flow pages exist yet that trace the packaging pipeline — no flow page exists yet.

## Deployment shape

This repository is not itself deployed. It is a tooling repository: running its scripts produces Docker images that are then deployed via the Helm charts managed in `openg2p-deployment` and `openg2p-helm`. The number of distinct packaging targets and whether the scripts run in CI or manually is not visible from the provided structural files.

## Where to read deeper

- [`raw/repos/openg2p-packaging/README.md`](https://github.com/OpenG2P/openg2p-packaging/blob/main/README.md) — the only structural file provided; points to docs.openg2p.org for full packaging instructions.
- OpenG2P documentation (docs.openg2p.org) — canonical packaging and installation guide per the README.
