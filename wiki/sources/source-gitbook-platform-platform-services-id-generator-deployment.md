---
title: ID Generator – Deployment Guide
type: source
slug: source-gitbook-platform-platform-services-id-generator-deployment
sources:
  - gitbook/platform/platform-services/id-generator/deployment.md
related: []
tags:
  - id-generator
  - deployment
  - helm
  - kubernetes
  - docker
  - platform-services
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: b5475b9e6f0d42f21710ea62ca088c219f576a335d02821d1529102797ffd43c
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/id-generator/deployment'
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/deployment.md` — the deployment guide for the OpenG2P ID Generator service, covering Helm chart installation on Kubernetes and Docker-based local/development setups.

## Summary

The document is an operator-facing deployment reference for the `openg2p-id-generator` Helm chart and Docker image. It covers Kubernetes prerequisites (Kubernetes 1.24+, Helm 3.x, PostgreSQL, optional Istio), quick-install and upgrade commands, the full Helm values schema, and the startup sequence (postgres-init Job → init container → main container → startup probe). Docker Compose and standalone `docker run` options are described for local development, along with multi-architecture build instructions using `docker buildx`. CI/CD image publishing is handled automatically by a GitHub Actions workflow that delegates to the central `openg2p-packaging` reusable workflow.

## Key claims

- The Helm chart (`openg2p/openg2p-id-generator`) installs two sub-chart dependencies: `common` (shared templates) and `postgres-init` (creates the database and user).
- ID types are configured under `idGenerator.appConfig.idTypes` as a name-to-settings map; each ID type gets its own database table created at startup. Tables for removed ID types are **not** dropped.
- Chart versions ≤ 1.1.3 do not automatically restart pods on `appConfig`-only changes; a manual `kubectl rollout restart` is required.
- The database and its data are preserved after `helm uninstall` because the postgres-init Job uses `resource-policy: keep`.
- The chart exposes eight filter-rule parameters (sequence limit, repeating limit, repeating-block limit, conjugative-even-digits limit, digit-group limits, notStartWith, restrictedNumbers) that govern which generated IDs are accepted; these significantly affect the available ID space.
- Pool parameters: `poolMinThreshold` (default 10 000), `poolGenerationBatchSize` (default 20 000), `poolCheckIntervalSeconds` (default 30), `exhaustionMaxAttempts` (default 1 000), `subBatchSize` (default 10 000).
- The service listens on container port 8000 and is exposed via a ClusterIP Service on port 80; Istio VirtualService routing is enabled by default on prefix `/v1/idgenerator/`.
- Horizontal Pod Autoscaler is supported (CPU and memory thresholds, default disabled).
- Environment variables prefixed `ID_GENERATOR__` override `appConfig` values at runtime.
- The official Docker image supports `linux/amd64` and `linux/arm64`; multi-arch builds require `docker buildx` and must `--push` (cannot `--load` locally).
- Production image publishing is via GitHub Actions → `openg2p-packaging` reusable workflow on every push.
- Default ID types shipped with the chart are `farmer` (12 digits) and `household` (10 digits).

## Terminology introduced

- **postgres-init** — a Helm sub-chart Job that creates the PostgreSQL database and user before the main service starts.
- **poolMinThreshold** — the minimum number of pre-generated IDs remaining before a replenishment batch is triggered.
- **poolGenerationBatchSize** — the number of IDs generated in each replenishment run.
- **exhaustionMaxAttempts** — the number of consecutive already-existing valid IDs encountered before the ID space for a type is declared exhausted.
- **sequenceLimit / repeatingLimit / repeatingBlockLimit / conjugativeEvenDigitsLimit / digitsGroupLimit / reverseDigitsGroupLimit / notStartWith / restrictedNumbers** — the eight configurable filter rules that determine which randomly generated numbers are accepted as valid IDs.
- **openg2p-packaging** — a central GitHub repository containing reusable CI/CD workflows for versioning, Helm chart publishing, and changelog generation across OpenG2P repos.
- **resource-policy: keep** — a Helm annotation on the postgres-init Job that prevents deletion of the job (and thus the database) on `helm uninstall`.

## Cross-references

- ID Generator service (openg2p-id-generator)
- OpenG2P Helm repository (`openg2p.github.io/openg2p-helm`)
- `openg2p-packaging` GitHub repository (CI/CD reusable workflows)
- Istio (service mesh / VirtualService routing)
- PostgreSQL (`commons-postgresql` cluster-shared instance)
- Functional specifications for ID Generator (filter rules, ID space by length)
- Local Setup guide for ID Generator
- GitHub Actions workflow at `OpenG2P/id-generator/.github/workflows/build-publish.yml`

## Notes for synthesis

- The document is purely operational; it does not explain _why_ the filter rules exist or what problem the pool pre-generation pattern solves — that meaning belongs in the functional specifications page.
- The chart defaults (`farmer`/`household` ID types) reveal assumptions about the primary use-case domain (agricultural/social registries), which is worth noting in entity-level synthesis.
- The note about chart ≤ 1.1.3 not restarting pods on config changes is a known operational gotcha that the entity page or a playbook should surface.
- No mention of backup/restore procedures or database migration strategy for schema changes when ID type definitions evolve — a potential gap worth flagging in the research queue.

## Links in the source

- [GitHub Actions workflow](https://github.com/OpenG2P/id-generator/blob/develop/.github/workflows/build-publish.yml)
- [openg2p-packaging](https://github.com/OpenG2P/openg2p-packaging)
- [config/default.yaml](https://github.com/OpenG2P/id-generator/blob/develop/config/default.yaml)
