---
title: 'ID Generator: Deployment Guide'
type: source
slug: source-gitbook-platform-platform-services-id-generator-deployment
sources:
  - gitbook/platform/platform-services/id-generator/deployment.md
related: []
tags:
  - id-generator
  - deployment
  - helm
  - docker
  - kubernetes
  - platform-services
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: ccea7f9c9322e20f17a60af562e4938b47493ef704dcb15c70b53ede39cb27b4
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/id-generator/deployment'
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/deployment.md` — the deployment guide for the OpenG2P ID Generator service.

## Summary

This document provides comprehensive deployment instructions for the `openg2p-id-generator` service across three modes: Helm chart on Kubernetes, Docker/Docker Compose for local use, and bare Python for local development. It documents the full Helm values reference including ID type configuration, pool management parameters, scaling (HPA), and optional Istio VirtualService routing. The service requires PostgreSQL and uses a postgres-init Job for database setup. CI/CD image publishing is automated via GitHub Actions delegating to the `openg2p-packaging` reusable workflow; multi-arch images support both `linux/amd64` and `linux/arm64`.

## Key claims

- The Helm chart is `openg2p/openg2p-id-generator`, available from `https://openg2p.github.io/openg2p-helm`.
- Kubernetes prerequisites: Kubernetes 1.24+, Helm 3.x, PostgreSQL (typically `commons-postgresql`), and optionally Istio.
- ID types are configured via `idGenerator.appConfig.idTypes` as a name-to-config map; each type requires an `idLength` (2–32 digits). Default types are `farmer` (12 digits) and `household` (10 digits).
- Pool management parameters: `poolMinThreshold` (default 1000), `poolGenerationBatchSize` (default 5000), `poolCheckIntervalSeconds` (default 30).
- The postgres-init Job carries a `resource-policy: keep` annotation — the database and data are preserved on `helm uninstall`.
- Startup sequence: postgres-init Job → init container waits for DB → main container starts, creates tables, fills initial pool → startup probe waits up to 5 minutes.
- Kubernetes resources created: ConfigMap, Deployment, Service (ClusterIP, port 80 → 8000), Secret (auto-generated DB password), Job (postgres-init), VirtualService (optional), HPA (optional).
- Default Istio VirtualService prefix is `/v1/idgenerator/`; default hostname is `idgenerator.trial.openg2p.org`.
- Docker Compose starts PostgreSQL 16 with a persistent volume alongside the service on port 8000.
- Multi-arch Docker images (`linux/amd64`, `linux/arm64`) are built with `docker buildx`; `--load` is incompatible with multi-arch builds and requires `--push` to a registry.
- CI publishing is handled by [`.github/workflows/build-publish.yml`](https://github.com/OpenG2P/id-generator/blob/main/.github/workflows/build-publish.yml) which delegates to the `openg2p-packaging` reusable workflow.
- Local development requires Python 3.11+ and PostgreSQL 14+; runs via `uvicorn id_generator.main:app`.
- Config file path is controlled by `CONFIG_PATH` env var, defaulting to [`config/default.yaml`](https://github.com/OpenG2P/id-generator/blob/develop/config/default.yaml).

## Terminology introduced

- **poolMinThreshold** — minimum number of available pre-generated IDs in the pool before a replenishment cycle is triggered.
- **poolGenerationBatchSize** — number of IDs generated in each replenishment cycle.
- **poolCheckIntervalSeconds** — interval in seconds between pool size checks.
- **postgres-init Job** — a Kubernetes Job that creates the database and user in PostgreSQL during initial deployment; uses `resource-policy: keep` to preserve data on uninstall.
- **openg2p-packaging** — a centralised GitHub repository providing reusable CI/CD workflows for versioning, Helm chart publishing, and changelog generation across OpenG2P repos.

## Cross-references

- `commons-postgresql` — shared PostgreSQL instance conventionally used in OpenG2P clusters
- Istio — referenced as optional service mesh for VirtualService routing
- `openg2p-packaging` repository — reusable CI/CD workflow provider
- GitHub Actions workflow at `OpenG2P/id-generator` [`.github/workflows/build-publish.yml`](https://github.com/OpenG2P/id-generator/blob/main/.github/workflows/build-publish.yml)
- [`config/default.yaml`](https://github.com/OpenG2P/id-generator/blob/develop/config/default.yaml) in the `id-generator` repo — default configuration file
- OpenG2P CI onboarding guide at `https://docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci/onboarding-a-new-repo`

## Notes for synthesis

- The document is self-contained and unambiguous. No contradictions detected.
- The entity page for the ID Generator service should point at this source for all deployment/configuration details rather than duplicating Helm values tables.
- The `resource-policy: keep` annotation on the postgres-init Job is a notable operational detail worth surfacing in an entity page — data persists even after Helm uninstall.
- Scaling is disabled by default (`replicaCount: 1`, HPA disabled) — worth noting in an entity page as a production consideration.
- The `CONFIG_PATH` env var is the primary mechanism for injecting custom ID type configurations in non-Helm deployments; Helm uses a generated ConfigMap instead.

## Links in the source

- [openg2p-packaging](https://github.com/OpenG2P/openg2p-packaging)
