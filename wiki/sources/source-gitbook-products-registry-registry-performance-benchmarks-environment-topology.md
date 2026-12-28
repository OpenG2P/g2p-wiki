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
  - deployment
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: e5b430757d2b8d56f1b0b35ea0072d5a7ac3d4caade505cc322d24facc4989ed
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/performance-benchmarks/environment-topology
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/performance-benchmarks/environment-topology.md`, part of the OpenG2P Registry product documentation under the performance benchmarks section.

## Summary

This document defines the reference deployment topology for OpenG2P Registry performance benchmarks: a 3-node AWS production setup comprising a Reverse Proxy node (`t3a.medium`), a Compute node (`m5a.4xlarge` running all Kubernetes application pods), and a Storage node (`t3a.2xlarge` hosting PostgreSQL 16 and NFS). The document explains how each infrastructure constraint — shared compute node, host-based Postgres, burstable storage instance, fixed gp3 IOPS ceiling, dual ingress paths, and always-on auth/audit middleware — shapes test design and result interpretation. It also records the specific pod specs, PostgreSQL tuning parameters, and PgBouncer configuration used in the benchmark runs, plus the full set of per-result environment pinning fields required for reproducibility.

## Key claims

- All application pods run on a single 16 vCPU / 64 GB `m5a.4xlarge` Kubernetes node; realistic free headroom for registry pods is estimated at 8–10 vCPU due to co-tenancy with platform services (Keycloak, Redis, MinIO, Kafka, Istio, eSignet, Superset, observability, etc.).
- PostgreSQL 16 runs directly on the Storage node (`t3a.2xlarge`, 8 vCPU / 32 GB) as a host process, not a Kubernetes pod; scaling means tuning `postgresql.conf`, adding PgBouncer, resizing the VM, or adding a read replica — not `kubectl scale`.
- The Storage node is a burstable `t3a` instance; under sustained load (especially 8-hour soak tests) CPU credit exhaustion can silently corrupt results; mitigation is enabling T3 Unlimited or substituting a non-burstable instance.
- gp3 storage at 3000 IOPS / 125 MB/s is a fixed I/O ceiling that large-table scans over 50–100M rows can saturate before CPU; disk IOPS/throughput/await is tracked alongside CPU.
- Two ingress paths are measured separately: in-cluster (Locust pod → ClusterIP, isolates microservice capacity) and end-to-end (through RP Nginx → Istio gateway → Keycloak, the real-world path where the 2-vCPU RP can itself bottleneck throughput).
- Auth is on the hot path; every API call validates an OIDC token against Keycloak; load scripts reuse tokens until expiry to benchmark the registry, not Keycloak's token endpoint.
- Audit middleware logs every API call non-blocking to `commons-services-auditmanager` and remains enabled throughout all benchmarks to keep results production-representative.
- Locust runs as an in-cluster pod for in-cluster tests and from a separate well-provisioned host for end-to-end tests; it is never co-located on the compute node under test.
- HPA is disabled and `requests == limits` are set on the pod under test for all Smoke and Primary tier runs.
- The `farmer-registry` (`staff-portal-api`) pod spec used in benchmarks is 2 vCPU / 2 GB RAM; AWE and Keycloak pods are fixed at 2 vCPU / 2 GB and 1 vCPU / 1 GB respectively.
- API Dockerfiles default to `NO_OF_WORKERS=8` (sized for larger pods); actual gunicorn/uvicorn worker count is tuned separately for the 2-vCPU benchmark pod.
- PostgreSQL `shared_buffers` is set to 8 GB (~25% of RAM) and `effective_cache_size` to 15.5 GB (~50% of RAM).
- PgBouncer runs in transaction pool mode on port 6432 with `max_client_conn=200`, `default_pool_size=50`.
- `consent_enforcement` and `partnerSignatureValidationEnabled` are both default-on; enabling them adds a PM key fetch and CM `/validate` hop per DCI search, making results non-comparable with a gates-off run.
- `max_connections` for PostgreSQL was not recorded in the checked-in config files.

## Terminology introduced

- **3-node production deployment** — the reference topology: Reverse Proxy + Compute (RKE2 K8s) + Storage (host Postgres + NFS).
- **In-cluster test** — Locust runs as a pod hitting the service ClusterIP, bypassing RP; isolates microservice capacity.
- **End-to-end test** — Locust runs from outside the cluster hitting the public hostname through RP → Istio gateway → Keycloak; reflects real-world user latency.
- **db-sweep** — a scenario category (referenced in `test-scenarios.md` §3) covering database-level configuration variations including gp3 IOPS/throughput bumps.
- **T3 Unlimited** — AWS feature to remove CPU credit throttling on burstable `t3`/`t3a` instance types; required for sustained DB load tests on the Storage node.
- **Environment pinning fields** — a defined set of variables (chart versions, image tags, git SHA, consent posture, node types, pod specs, worker count, Postgres config, data volumes, Locust config) recorded per result set to ensure reproducibility.
- **Pod-Scale** — the horizontal scaling dimension being tested: 1→2→3 `staff-portal-api` pods on the shared compute node.

## Cross-references

- `openg2p-deployment` repository, [`automation/production/aws/aws-config.example.yaml`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/production/aws/aws-config.example.yaml) and `prod-config.example.yaml` — source for node sizing.
- `farmer-registry` repository, [`performance-testing/postgres-settings/pg-settings.txt`](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/postgres-settings/pg-settings.txt) and [`pgbouncer-config.txt`](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/postgres-settings/pgbouncer-config.txt) — source for DB/PgBouncer config.
- `staff-api/test-scenarios.md` — referenced for scenario definitions (§3 db-sweep, §7 Primary tier, §8 Prep/consent posture).
- `locust/api/` — load scripts referenced for token reuse strategy.
- Keycloak (`commons-keycloak`) — OIDC token validation on every API request.
- `commons-services-auditmanager` — receives non-blocking audit log entries per API call.
- RKE2 Kubernetes — the container orchestration runtime on the Compute node.
- Prometheus + Grafana (rancher-monitoring) and OpenTelemetry + Loki — observability stack used to capture benchmark metrics.
- `node_exporter` / `postgres_exporter` / `pg_stat_statements` — used on the Storage node for Postgres-specific metrics during test windows.

## Notes for synthesis

- `max_connections` PostgreSQL parameter is explicitly noted as not yet recorded in the checked-in config — a known gap in the benchmark specification.
- Master Data Service, Audit Manager, and ID Generator pod specs are listed as "to be configured" — incomplete at time of writing.
- The document is tightly coupled to `test-scenarios.md` for scenario definitions; a complete picture of the benchmark methodology requires reading both documents together.
- The finding that the RP (`t3a.medium`, 2 vCPU) can bottleneck end-to-end throughput is explicitly called out as a finding, not a defect — worth noting in any entity page about the registry deployment topology.
- The `NO_OF_WORKERS=8` Dockerfile default vs. the actual tuned count is a subtle source of misconfiguration risk; not documented what the tuned value actually is in this document.
