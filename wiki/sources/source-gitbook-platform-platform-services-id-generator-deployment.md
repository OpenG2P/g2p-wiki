---
title: ID Generator Service — Deployment Guide
type: source
slug: source-gitbook-platform-platform-services-id-generator-deployment
sources:
  - gitbook/platform/platform-services/id-generator/deployment.md
related:
  - entity-id-generator
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-postgres-init
tags:
  - id-generator
  - deployment
  - helm
  - kubernetes
  - docker
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e4e77e5d6f48b46526fc9f9403641657933f1c6216b964ba002c430280e55cdc
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/id-generator/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/id-generator/deployment.md` — the official deployment guide for the OpenG2P ID Generator service.

## Summary

The document covers all three deployment modes for the `openg2p-id-generator` service: Kubernetes via Helm chart, Docker Compose / Docker run for local or container-based environments, and bare-metal local development using Python and uvicorn. The Helm chart deploys against a shared PostgreSQL instance (typically `commons-postgresql`) and optionally integrates Istio for VirtualService routing. Pool behaviour — minimum threshold, batch size, and check interval — is configurable via Helm values and stored in a ConfigMap. ID types (name and digit length) are also defined in the same ConfigMap; adding or removing types requires a `helm upgrade` that triggers a pod restart. A `postgres-init` Job handles database and user creation on first install, and uses `resource-policy: keep` so data survives a `helm uninstall`. The official multi-architecture Docker image (`linux/amd64`, `linux/arm64`) is published to Docker Hub via GitHub Actions on every push, with a documented manual build path using `docker buildx` for hotfixes.

## Key claims

- Helm chart name is `openg2p/openg2p-id-generator`; served from `https://openg2p.github.io/openg2p-helm`.
- Default Istio VirtualService routes traffic to `/v1/idgenerator/` prefix on the `internal` gateway.
- Pool defaults: `poolMinThreshold: 1000`, `poolGenerationBatchSize: 5000`, `poolCheckIntervalSeconds: 30`.
- Default ID types bundled in the chart: `farmer` (12 digits) and `household` (10 digits); ID length range is 2–32 digits.
- Horizontal Pod Autoscaler (HPA) is disabled by default; min/max replicas are 1 and 5 respectively.
- A `postgres-init` Kubernetes Job creates the database and user; it carries `resource-policy: keep` so a `helm uninstall` does not drop the database or its data.
- Startup sequence: postgres-init Job → init container (waits for DB) → main container (creates tables, fills pool) → startup probe (up to 5 minutes).
- Service exposes ClusterIP on port 80 mapped to container port 8000.
- Docker image supports `linux/amd64` and `linux/arm64`; `--load` with `docker buildx` only works for single-platform builds.
- CI/CD publishes images automatically via GitHub Actions at `.github/workflows/docker-build.yml` on every push to the repository.
- Local development requires Python 3.11+ and PostgreSQL 14+; service is run with `uvicorn id_generator.main:app`.
- Application config path is controlled by the `CONFIG_PATH` environment variable (default `config/default.yaml`).

## Terminology introduced

- **poolMinThreshold** — the minimum number of pre-generated IDs that must remain in the pool before a replenishment cycle is triggered.
- **poolGenerationBatchSize** — the number of IDs generated in each replenishment cycle.
- **poolCheckIntervalSeconds** — how often (in seconds) the service checks whether the pool needs replenishment.
- **postgres-init Job** — a Kubernetes Job that creates the database and user on first install; marked with `resource-policy: keep` to survive uninstall.
- **ID type** — a named category of identifier (e.g. `farmer`, `household`) with a configured digit length, managed via the Helm values ConfigMap.

## Cross-references

- OpenG2P ID Generator service (the service being deployed)
- OpenG2P Helm repository (`openg2p-helm`)
- PostgreSQL (`commons-postgresql` shared cluster instance)
- Istio (optional VirtualService routing layer)
- GitHub Actions workflow for automated Docker image publishing

## Notes for synthesis

- The document is deployment-only; it does not describe the service's API surface, data model, or pool-management algorithm — those belong to other source documents.
- The `resource-policy: keep` on the postgres-init Job is a non-obvious operational detail worth surfacing in any entity page covering the ID Generator's deployment shape.
- The Helm values tables contain specific defaults (threshold, batch size, interval) that are authoritative config details; an entity page should characterise the pool-management pattern and point here rather than re-enumerate these values.
- No versioning information for the Helm chart itself is given; the `develop` tag is used as the example Docker image tag, suggesting the guide targets the development/trunk build.
