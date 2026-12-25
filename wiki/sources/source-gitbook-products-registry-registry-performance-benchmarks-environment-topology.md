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
  - deployment
  - kubernetes
  - postgresql
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: aa98dbfb3651b811171d083e245ee1891bf84424719aec839033e8eb55466e56
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/performance-benchmarks/environment-topology
---
## Origin

GitBook documentation page under `products/registry/registry/performance-benchmarks/environment-topology.md`, part of the OpenG2P Registry module's performance benchmarking documentation.

## Summary

This source defines the reference infrastructure topology used for OpenG2P Registry performance benchmarks: a 3-node AWS deployment (reverse proxy, compute, storage) from `openg2p-deployment/automation/production`. All application pods run on a single RKE2 Kubernetes node (m5a.4xlarge, 16 vCPU / 64 GB), PostgreSQL 16 runs host-based on a separate storage node (t3a.2xlarge, 8 vCPU / 32 GB), and a lightweight reverse proxy handles public ingress. The document details how each topology constraint — shared compute headroom, burstable storage node CPU credits, fixed gp3 IOPS ceiling, and dual ingress paths — shapes how benchmarks are conducted and how results must be interpreted. It also specifies pod resource configurations, PostgreSQL and PgBouncer tuning parameters, and the environment pinning fields that must be recorded with every result set to ensure comparability.

## Key claims

- The production reference topology uses exactly 3 nodes: a `t3a.medium` reverse proxy (2 vCPU / 4 GB), an `m5a.4xlarge` compute node (16 vCPU / 64 GB) running all K8s app pods, and a `t3a.2xlarge` storage node (8 vCPU / 32 GB) running host-based PostgreSQL 16 and NFS.
- All application pods — including Keycloak, Redis, MinIO, Kafka, Istio, master-data, eSignet, Superset, observability — share the single compute node; realistic free headroom for registry pods is estimated at 8–10 vCPU.
- PostgreSQL is not a K8s pod; scaling it means postgresql.conf tuning, PgBouncer connection pooling, VM resize, or optional read replicas — not `kubectl scale`.
- The storage node is a burstable t3a instance; sustained DB load can exhaust CPU credits and corrupt results; T3 Unlimited mode or a non-burstable substitute is required for soak tests.
- gp3 storage is provisioned at 3000 IOPS / 125 MB/s and can saturate before CPU on large-table scan workloads (50–100M row search/dedup).
- Two ingress paths are measured separately: in-cluster (Locust pod → ClusterIP) for per-pod capacity numbers, and end-to-end (through RP Nginx → Istio gateway → Keycloak) for real-world latency; the RP at 2 vCPU can itself become a bottleneck.
- Every API call validates an OIDC token against Keycloak; load scripts reuse tokens until expiry to benchmark the registry, not Keycloak's token endpoint.
- Audit middleware (non-blocking, to `commons-services-auditmanager`) remains enabled throughout all benchmark runs for production representativeness.
- The farmer-registry (`staff-portal-api`) pod spec for Smoke and Primary tier runs is 2 vCPU / 2 GB RAM; AWE and Keycloak are fixed at 2 vCPU/2 GB and 1 vCPU/1 GB respectively; HPA is disabled with `requests == limits`.
- API Dockerfiles default to `NO_OF_WORKERS=8`, which is sized for a much larger pod than 2 vCPU; worker count must be tuned per actual pod size and recorded per result set.
- PostgreSQL tuning on the storage node: `shared_buffers=8GB`, `work_mem=16MB`, `maintenance_work_mem=2GB`, `effective_cache_size=15.5GB`.
- PgBouncer configuration: `pool_mode=transaction`, `max_client_conn=200`, `default_pool_size=50`, `min_pool_size=10`, `reserve_pool_size=10`.
- `max_connections` is not yet recorded per run in the checked-in config files.
- Consent enforcement (`global.consentEnforcementEnabled`) and partner signature validation (`global.partnerSignatureValidationEnabled`) both default on; each DCI search with these enabled includes a PM key fetch and CM `/validate` hop, making results non-comparable with gates-off runs.
- Environment pinning fields required per result set include: chart version + image tags + git SHA, consent/signature posture, node instance types + T3 Unlimited status, pod resource specs + gunicorn/uvicorn worker count, PostgreSQL version + any config changes, data volume (row counts), and Locust version + run location.

## Terminology introduced

- **3-node production deployment** — the canonical reference topology from `openg2p-deployment/automation/production` used as the benchmark target.
- **Compute node** — the single m5a.4xlarge RKE2 Kubernetes node running all application pods.
- **Storage node** — the t3a.2xlarge VM running host-based PostgreSQL 16 and NFS (not a K8s pod).
- **Reverse Proxy (RP)** — t3a.medium node handling public ingress via WireGuard endpoint, admin Nginx, and TLS.
- **In-cluster ingress** — load path from Locust pod directly to service ClusterIP, used to isolate microservice capacity.
- **End-to-end ingress** — load path through RP Nginx → Istio gateway → Keycloak, representing real-world user latency.
- **db-sweep scenarios** — benchmark scenarios that vary DB configuration (e.g. gp3 IOPS bump) to find I/O-bound limits; referenced to `test-scenarios.md §3`.
- **Environment pinning fields** — the set of configuration values that must be recorded alongside every benchmark result to ensure comparability across runs.
- **T3 Unlimited** — AWS feature to allow burstable instances to sustain CPU beyond credit limits; required on the storage node for soak tests.
- **Pod-Scale** — the horizontal scaling test dimension (1→2→3 `staff-portal-api` pods) evaluated on the shared compute node.
- **AWE** — an application component running as a fixed-count pod alongside the registry on the compute node; not further defined in this source.
- `commons-keycloak` — the Keycloak instance used for OIDC token validation on every API call.
- `commons-services-auditmanager` — the audit middleware service that receives non-blocking per-request audit logs.

## Cross-references

- OpenG2P Registry (`staff-portal-api` / farmer-registry)
- `openg2p-deployment` repository, path `automation/production/aws/`
- RKE2 Kubernetes
- PostgreSQL 16
- PgBouncer
- Keycloak (`commons-keycloak`)
- Istio service mesh
- Locust (load testing framework)
- Prometheus + Grafana (rancher-monitoring)
- OpenTelemetry + Loki
- `node_exporter` / `postgres_exporter`
- `pg_stat_statements`
- Redis, MinIO, Kafka, Superset (co-tenant pods on compute node)
- eSignet (co-tenant pod on compute node)
- AWE (co-tenant pod on compute node)
- Master Data Service
- Audit Manager (`commons-services-auditmanager`)
- ID Generator
- DCI sync-search protocol
- `test-scenarios.md` (sibling document in the same benchmarks directory)
- `postgres-settings/pg-settings.txt` and `postgres-settings/pgbouncer-config.txt` (sibling config files)

## Notes for synthesis

- The document is a topology reference for benchmarking, not a general deployment guide; claims about vCPU headroom (8–10 vCPU free for registry pods) are estimates, not hard guarantees.
- Master Data Service, Audit Manager, and ID Generator pod specs are listed as "to be configured" — these are gaps in the documented benchmark environment.
- `max_connections` for PostgreSQL is explicitly noted as not yet recorded in the checked-in config files; this is a known gap affecting reproducibility.
- The gunicorn/uvicorn worker count discrepancy (Dockerfile default of `NO_OF_WORKERS=8` vs actual 2-vCPU pod tuning) is flagged as a potential source of misconfiguration if defaults are used uncritically.
- The consent/signature posture flags are load-bearing for result comparability — any entity or concept page covering DCI search performance should reference this incompatibility between gates-on and gates-off runs.
- The source references `staff-api/test-scenarios.md` for scenario definitions (§3, §7, §8) but that document is not included here; synthesis passes covering benchmark scenarios should locate and ingest it.

## Links in the source

- [automation/production/aws/aws-config.example.yaml](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/production/aws/aws-config.example.yaml)
