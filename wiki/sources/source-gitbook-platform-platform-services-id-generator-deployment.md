---
title: 'ID Generator Service: Deployment Guide'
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
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: e4e77e5d6f48b46526fc9f9403641657933f1c6216b964ba002c430280e55cdc
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/id-generator/deployment
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/deployment.md`, covering Helm chart installation, Docker setup, and local development for the `openg2p-id-generator` service.

## Summary

The ID Generator service deploys via the `openg2p-id-generator` Helm chart on Kubernetes, requiring PostgreSQL and optionally Istio for VirtualService routing. The chart manages a postgres-init Job (with a `resource-policy: keep` so data survives uninstall), an init container that waits for database readiness, and the main service container which creates tables and fills the initial ID pool. ID types (name → digit length) and pool parameters (min threshold, batch size, check interval) are configurable via Helm values and injected as a ConfigMap. For local development, Docker Compose is the recommended path; the service is a Python/FastAPI application running under Uvicorn, configurable entirely via environment variables. The official Docker image is multi-architecture (amd64 and arm64), published to Docker Hub via GitHub Actions on every push.

## Key claims

- Helm chart name: `openg2p/openg2p-id-generator`; chart repo at `https://openg2p.github.io/openg2p-helm`.
- Default Kubernetes prerequisites: Kubernetes 1.24+, Helm 3.x, PostgreSQL (typically `commons-postgresql`), Istio optional.
- Startup sequence: postgres-init Job → init container (DB readiness check) → main container (table creation + pool fill) → startup probe (up to 5-minute timeout).
- The postgres-init Job carries `resource-policy: keep`, so the database and its data are preserved after `helm uninstall`.
- Kubernetes resources created: ConfigMap, Deployment, Service (ClusterIP, port 80 → 8000), Secret (auto-generated DB password), Job (postgres-init), VirtualService (optional), HPA (optional).
- Pool parameters: `poolMinThreshold` (default 1000), `poolGenerationBatchSize` (default 5000), `poolCheckIntervalSeconds` (default 30).
- Default ID types: `farmer` (12 digits), `household` (10 digits); adding/removing types requires updating `appConfig.idTypes` and running `helm upgrade`.
- Istio VirtualService defaults: gateway `internal`, URL prefix `/v1/idgenerator/`.
- HPA disabled by default; configurable min 1 / max 5 replicas.
- Local dev: Python 3.11+, PostgreSQL 14+; run via `uvicorn id_generator.main:app`.
- Service entry point module: `id_generator.main:app`.
- Config file path controlled by `CONFIG_PATH` env var (default `config/default.yaml`).
- Multi-arch Docker image supports `linux/amd64` and `linux/arm64`; `--load` only works for single-platform builds; multi-arch requires `--push` to a registry.
- GitHub Actions workflow at `.github/workflows/docker-build.yml` handles automated image publishing on push.

## Terminology introduced

- **ID type** — a named category of ID (e.g., `farmer`, `household`) with a configured digit length (2–32), managed as a key in `appConfig.idTypes`.
- **Pool** — the pre-generated buffer of unique IDs held in PostgreSQL, replenished by a background job when it falls below `poolMinThreshold`.
- **postgres-init Job** — a Kubernetes Job that creates the database and user; marked `resource-policy: keep` so it and its data survive chart uninstall.
- **`poolMinThreshold`** — the minimum number of available IDs in the pool before a replenishment cycle is triggered.
- **`poolGenerationBatchSize`** — number of IDs generated in each replenishment cycle.

## Cross-references

- OpenG2P Helm chart repository (`openg2p-helm`)
- `commons-postgresql` (shared PostgreSQL instance in the OpenG2P cluster)
- Istio (VirtualService and gateway integration)
- GitHub Actions workflow for Docker image publishing (`id-generator` repository)
- Docker Hub image `openg2p/openg2p-id-generator`

## Notes for synthesis

- The deployment guide is comprehensive and standalone; no contradictions detected internally.
- The `CONFIG_PATH` env var points to a YAML config file; the relationship between this file and the Helm-injected ConfigMap should be clarified in an entity page — it is not explicitly stated whether the Helm chart mounts the ConfigMap as `config/default.yaml` or as a separate path.
- No mention of secrets management beyond the auto-generated DB password Secret; operators using external secret managers (e.g., Vault, External Secrets) will need to consult other sources.
- Replica count defaults to 1, but the pool is shared in PostgreSQL, so multi-replica deployments are safe from a data-consistency standpoint — this architectural guarantee is implied but not stated explicitly.
