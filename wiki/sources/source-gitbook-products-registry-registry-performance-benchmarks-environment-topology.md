---
title: 'Registry Performance Benchmarks: Environment & Topology'
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-environment-topology
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/environment-topology.md
related: []
tags:
  - registry
  - performance
  - benchmarks
  - infrastructure
  - kubernetes
  - postgresql
  - aws
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 442d2dc1d0ecd8531e248e28e6e898ea4b20467d8fe249cf5ca173a3c55f8a43
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/environment-topology
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/environment-topology.md`, part of the OpenG2P Registry performance benchmarks documentation set.

## Summary

This source defines the reference hardware topology and configuration that underpins all OpenG2P Registry performance benchmarks. The canonical deployment is a 3-node AWS setup: a `t3a.medium` reverse proxy for public ingress, an `m5a.4xlarge` single-node RKE2 Kubernetes cluster carrying all application pods, and a `t3a.2xlarge` host (non-containerised) PostgreSQL 16 server with NFS. The document explains how each topological constraint — shared compute node, host-based Postgres, burstable t3a storage, fixed gp3 IOPS ceiling, two distinct ingress paths, and always-on audit middleware — shapes how benchmark tests are designed and how results must be interpreted. It also pins the exact pod resource specs, PostgreSQL/PgBouncer configuration values, and per-run environment fields that must be recorded alongside any result set to ensure reproducibility.

## Key claims

- All application pods (Keycloak, Redis, MinIO, Kafka, Istio, master-data, eSignet, Superset, observability, AWE, registry) share a single 16 vCPU / 64 GB compute node; realistic free headroom for registry pods is estimated at 8–10 vCPU.
- PostgreSQL 16 runs directly on the storage node (host process, not a Kubernetes pod); "DB scaling" means configuration tuning (postgresql.conf, PgBouncer), VM resize, or optional read replica — not `kubectl scale`.
- The storage node is a burstable `t3a` instance; under sustained load (especially 8-hour soak tests), CPU credit exhaustion can silently corrupt results; T3 Unlimited mode or a non-burstable substitute is required for DB load tests.
- Disk I/O ceiling is 3000 IOPS / 125 MB/s on gp3; large-table scans over 50–100M rows can saturate disk before CPU, so IOPS/throughput/await must be tracked alongside CPU.
- Two ingress paths are measured and labeled separately: in-cluster (Locust pod → ClusterIP) isolates microservice throughput; end-to-end (through RP Nginx → Istio gateway → Keycloak) reflects real-world user latency and can itself be bottlenecked by the 2 vCPU reverse proxy.
- Every API call validates an OIDC token against Keycloak; load scripts reuse tokens until expiry to benchmark the registry, not Keycloak's token endpoint.
- Audit middleware (non-blocking, to `commons-services-auditmanager`) is kept enabled throughout all runs to keep benchmarks production-representative.
- `farmer-registry` (`staff-portal-api`) pod spec for Smoke and Primary tier runs: 2 vCPU / 2 GB RAM; AWE and Keycloak are fixed-count pods at 2 vCPU/2 GB and 1 vCPU/1 GB respectively.
- The API Dockerfiles default to `NO_OF_WORKERS=8` (sized for a much larger pod); the benchmark tunes this down for the actual 2-vCPU pod spec.
- PostgreSQL is configured with `shared_buffers=8 GB`, `work_mem=16 MB`, `maintenance_work_mem=2 GB`, `effective_cache_size=15.5 GB`; PgBouncer runs in transaction pool mode at `max_client_conn=200`, `default_pool_size=50`.
- `max_connections` is not yet recorded per run in the checked-in configuration files.
- Consent enforcement (`global.consentEnforcementEnabled`) and partner signature validation (`global.partnerSignatureValidationEnabled`) are both on by default; each DCI search with these enabled incurs a PM key fetch plus a Consent Management `/validate` hop, making results non-comparable with a gates-off run.
- Locust runs as a pod on the cluster for in-cluster tests and from a separate well-provisioned host for end-to-end tests; it is never co-located on the compute node under test.
- Metrics are captured via Prometheus + Grafana (rancher-monitoring), OpenTelemetry + Loki for pod-level metrics, and `node_exporter`/`postgres_exporter`/`pg_stat_statements` on the storage node.
- HPA is disabled and `requests == limits` on the pod under test for all benchmark runs.

## Terminology introduced

- **3-node production deployment** — the canonical OpenG2P production topology: Reverse Proxy node, Compute node (single RKE2 K8s node), Storage node (host Postgres + NFS).
- **In-cluster ingress** — Locust pod communicating directly to service ClusterIP, isolating the microservice from reverse-proxy overhead.
- **End-to-end ingress** — traffic routed through the public reverse proxy (Nginx) → Istio gateway → Keycloak, representing real-world user latency.
- **T3 Unlimited mode** — AWS feature that removes the CPU credit ceiling on burstable t3/t3a instances; required for sustained DB load tests on the storage node.
- **db-sweep scenarios** — a category of test scenarios (defined in `test-scenarios.md` §3) that vary DB-layer configuration (IOPS bump, VM resize, PgBouncer tuning) to find the DB-side ceiling.
- **Environment pinning fields** — a defined set of parameters (chart version, image tags, git SHA, consent posture, instance types, pod specs, worker count, Postgres config, data volumes, Locust config) that must be recorded with every result set to ensure reproducibility.
- **Consent/signature posture** — the combination of `global.consentEnforcementEnabled` and `global.partnerSignatureValidationEnabled` flags; must be recorded per run because they materially change per-request latency.

## Cross-references

- OpenG2P Registry (`staff-portal-api` / `farmer-registry`)
- RKE2 Kubernetes (single-node compute)
- PostgreSQL 16 (host-based on storage node)
- PgBouncer (connection pooler in front of Postgres)
- Keycloak (`commons-keycloak`) — OIDC token validation on every API call
- AWE (runs as a fixed-count pod on the shared compute node)
- Consent Management system — `/validate` hop per DCI search when consent enforcement is enabled
- Partner Management — key fetch per DCI search when partner signature validation is enabled
- `commons-services-auditmanager` — audit middleware target
- Locust — load generator
- Prometheus + Grafana (rancher-monitoring) — metrics collection
- OpenTelemetry + Loki — pod-level observability
- Istio — service mesh / ingress gateway
- MinIO, Kafka, Redis, Superset, eSignet — co-tenant pods on the shared compute node
- `openg2p-deployment/automation/production` — source of the topology definition

## Notes for synthesis

- `max_connections` is explicitly flagged as not yet recorded in the checked-in config files; any entity page on the registry benchmark environment should note this gap.
- The document is part of a multi-file benchmark documentation set; `test-scenarios.md` is a sibling document referenced heavily for scenario definitions (§3, §7, §8). The topology page is designed to be read alongside it; synthesis of a benchmark entity page should treat both as co-primary sources.
- The pod resource specs for Master Data Service, Audit Manager, and ID Generator are listed as "to be configured" — these are open gaps in the documentation.
- The gunicorn/uvicorn worker count (`NO_OF_WORKERS`) is called out as a non-obvious tuning variable: the Dockerfile default of 8 is explicitly wrong for a 2-vCPU pod. This is the kind of operator-knowledge gap the wiki should preserve.
- Results from runs with consent enforcement on vs. off are explicitly non-comparable; any synthesis of benchmark results must surface this as a mandatory comparison qualifier.
