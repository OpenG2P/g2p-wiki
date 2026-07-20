---
title: 'ID Generator: Deployment Guide'
type: source
slug: source-gitbook-platform-platform-services-id-generator-deployment
sources:
  - gitbook/platform/platform-services/id-generator/deployment.md
related:
  - entity-id-generator
  - entity-openg2p-helm
tags:
  - id-generator
  - deployment
  - helm
  - kubernetes
  - docker
  - platform-services
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: a292440ba62d48b193ad374ff0227596e5d3d1142b134c0a86db6db33eae4ee6
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/id-generator/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/id-generator/deployment.md` — the official deployment guide for the OpenG2P ID Generator service, covering Helm chart installation, Docker/Docker Compose setup, and local Python development.

## Summary

The ID Generator is deployed via the `openg2p-id-generator` Helm chart on Kubernetes, requiring Kubernetes 1.24+, Helm 3.x, and PostgreSQL (typically the shared `commons-postgresql` instance). ID types and pool behaviour are configured via `appConfig.idTypes` in Helm values; the pool replenishment thresholds and intervals are tunable. Startup is sequenced through a `postgres-init` Job, an init container waiting for DB readiness, and a startup probe that allows up to five minutes before the main container is declared ready. For local development, Docker Compose is the recommended path; a bare Python 3.11+/uvicorn path is also documented. Images are published automatically to Docker Hub via GitHub Actions, delegating to the `openg2p-packaging` reusable workflow for versioning and Helm chart publishing; multi-arch (`linux/amd64`, `linux/arm64`) builds are supported.

## Key claims

- The Helm chart is hosted at `https://openg2p.github.io/openg2p-helm` under the chart name `openg2p/openg2p-id-generator`.
- ID types are defined as a map under `idGenerator.appConfig.idTypes`, each with an `idLength` field (valid range 2–32 digits). Default types are `farmer` (12 digits) and `household` (10 digits).
- Pool management defaults: `poolMinThreshold: 1000`, `poolGenerationBatchSize: 5000`, `poolCheckIntervalSeconds: 30`.
- Startup sequence is strictly ordered: postgres-init Job → init container (waits for DB) → main container (creates tables, fills initial pool) → startup probe (up to 5 minutes).
- The `postgres-init` Job carries `resource-policy: keep`, so the database and its data are preserved when `helm uninstall` is run.
- The Kubernetes Service exposes the pod on port 8000 via ClusterIP on port 80.
- Auto-generated DB password is stored in a Kubernetes Secret; no manual credential provisioning is required.
- Istio integration is enabled by default (`idGenerator.istio.enabled: true`), with a VirtualService routing under the prefix `/v1/idgenerator/` to an internal gateway.
- HPA is disabled by default; when enabled, it scales between 1 and 5 replicas.
- Default replica count is 1.
- CI/CD publishes images automatically on push via GitHub Actions, delegating to `openg2p-packaging` for versioning, Helm chart publishing, and changelog generation.
- Multi-arch Docker images support both `linux/amd64` and `linux/arm64`.
- Local development requires Python 3.11+ and PostgreSQL 14+; the service is served via `uvicorn`.
- Configuration is loaded from a YAML file pointed to by `CONFIG_PATH` (default: `config/default.yaml`).

## Terminology introduced

- `openg2p-id-generator` — the Helm chart name for the ID Generator service.
- `idTypes` — the Helm/app config key mapping named ID type identifiers to their configuration (primarily `idLength`).
- `poolMinThreshold` — the minimum count of pre-generated IDs in the pool before a replenishment cycle triggers.
- `poolGenerationBatchSize` — the number of IDs generated in a single replenishment cycle.
- `poolCheckIntervalSeconds` — how often (in seconds) the service checks whether the pool needs replenishment.
- `postgres-init` — a Kubernetes Job that provisions the database and user before the main service starts; persists beyond `helm uninstall` via `resource-policy: keep`.
- `commons-postgresql` — the shared PostgreSQL instance conventionally used within an OpenG2P cluster.
- `openg2p-packaging` — the central GitHub repository housing reusable CI workflows for versioning, Docker publishing, and Helm chart releases across OpenG2P services.

## Cross-references

- ID Generator service (the service this guide deploys)
- openg2p-helm (Helm chart repository hosting the chart)
- openg2p-packaging (reusable CI/CD workflow repository)
- commons-postgresql (shared PostgreSQL dependency in OpenG2P clusters)
- Istio (optional service mesh for VirtualService routing)
- GitHub Actions (CI/CD platform used for automated image builds and Helm publishing)
- Docker Hub (image registry target for published images)

## Notes for synthesis

- The `resource-policy: keep` annotation on the `postgres-init` Job is a notable operational behaviour — it means uninstalling the Helm release does not drop the database, which is intentional for safety but must be understood by operators doing clean teardowns.
- The default replica count of 1 with HPA disabled suggests the service is not expected to be high-traffic by default; the entity page should note this for production sizing guidance.
- The `idLength` range of 2–32 is stated in the values reference table but is not validated in any code visible in this document; synthesis should flag this as unverified unless the source code confirms it.
- The document links to a CI onboarding guide at `docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci/onboarding-a-new-repo` — this URL is external and not ingested; worth adding to the research queue if the CI/CD pattern is important for the entity page.
- The startup probe's 5-minute window implies initial pool fill (default batch size 5000) may be slow on cold starts; this is an operational concern worth surfacing on the entity page.
