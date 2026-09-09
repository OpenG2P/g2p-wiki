---
title: 'Audit Manager: Deployment Guide'
type: source
slug: source-gitbook-platform-platform-services-audit-manager-deployment
sources:
  - gitbook/platform/platform-services/audit-manager/deployment.md
related: []
tags:
  - audit-manager
  - deployment
  - helm
  - kafka
  - postgres
  - kubernetes
  - docker-compose
  - operations
  - security
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 2fe315878eb3c55bb67cfd6124cbe0928f948624f481b81194d09d54e685d31e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/deployment.md` — the deployment guide for the OpenG2P Audit Manager service.

## Summary

The document describes how to run the Audit Manager in two modes: locally via Docker Compose (single command brings up Postgres, Kafka in KRaft mode, and the service) and in Kubernetes via a Helm chart published to the shared OpenG2P Helm repository. The Helm chart provisions resources in a fixed order — DB creation (postgres-init subchart), Kafka topic init Job, ConfigMap, Deployment with initContainer health gates, Service, Istio VirtualService, and HPA. Configuration is layered: environment variables override a YAML config file, which overrides built-in defaults. The document includes a detailed operational runbook covering backpressure, consumer lag, DLQ inspection, and SQL query patterns for audit investigation. Security relies on external enforcement (Istio/API gateway) rather than built-in authentication or authorization.

## Key claims

- Docker Compose start command is `docker compose up --build`; the service exposes its API at port 8000 under the prefix `/v1/auditmanager/`.
- The Helm chart is published at `https://openg2p.github.io/openg2p-helm` and installs as release `audit-manager` in the `openg2p` namespace by default.
- Chart provisioning order: (1) postgres-init subchart creates DB/user, (2) Kafka topic init Job creates `openg2p.audit.events` and `openg2p.audit.dlq`, (3) ConfigMap, (4) Deployment with `postgres-checker` initContainer, (5) ClusterIP Service + Istio VirtualService, (6) HPA (CPU-based, default 2–12 replicas).
- Kafka topic init is idempotent and can be disabled with `auditManager.topicInit.enabled: false` when topics are managed externally (e.g. Strimzi KafkaTopic CR).
- Configuration layering priority: environment variables (using `__` as nested delimiter) > YAML config at `$CONFIG_PATH` > built-in defaults in `src/audit_manager/config.py`.
- Default partition retention is 84 months (7 years), configurable via `AUDIT_MANAGER__DATABASE__PARTITION_RETENTION_MONTHS`.
- In-process ingest queue default bound is 10,000 events; a full queue causes 503 backpressure responses.
- `helm uninstall` does not drop the Postgres database/role or Kafka topics; a bundled script `scripts/uninstall-audit-manager.sh` handles full teardown with a dry-run flag.
- The service has no built-in authentication or per-caller authorization; both must be enforced externally at Istio or API gateway layer.
- The `details` JSONB column may carry PII; access should be restricted to compliance/investigators via a separate read-only DB role.
- The service DB user requires only `CONNECT`, `USAGE`, `INSERT`, `SELECT` — no `UPDATE` or `DELETE`, enforcing append-only semantics.
- Cryptographic non-repudiation (hash-chaining) is noted as a future capability, not present in the first release.
- DLQ topic `openg2p.audit.dlq` holds schema-invalid events; the consumer drops malformed events to keep the main pipeline flowing.

## Terminology introduced

- **topicInit** — Helm chart sub-job that creates Kafka topics idempotently on install/upgrade.
- **postgres-checker** — initContainer in the Deployment that blocks pod startup until Postgres is reachable.
- **DLQ** (`openg2p.audit.dlq`) — dead-letter Kafka topic for schema-invalid audit events.
- **partitionRetentionMonths** — config knob controlling how many months of partitioned audit data are retained (default 84 / 7 years).
- **queue_max_size** — in-process bounded queue between the HTTP ingest path and the Kafka producer; when full the service returns 503 backpressure.

## Cross-references

- OpenG2P Helm repository (`https://openg2p.github.io/openg2p-helm`) — shared chart repository for all OpenG2P Helm charts.
- `postgres-init` subchart — shared OpenG2P chart that creates the database and user.
- Istio VirtualService — expected ingress/routing mechanism for the service.
- `commons-postgresql` and `commons-kafka` — expected shared infrastructure release names in a typical cluster.
- Strimzi `KafkaTopic` CR — alternative to the built-in topic init Job for platform-managed Kafka.
- Functional specifications (`functional-specifications.md`) — referenced for PII handling details.
- CI pipeline page (`releases/helm-docker-versioning-and-ci/ci-pipeline.md`) — referenced for Helm chart versioning context.

## Notes for synthesis

- Authentication and authorization are explicitly absent from the service itself; any entity page for Audit Manager must flag this dependency on Istio/gateway as a deployment constraint, not a gap.
- The uninstall script path (`scripts/uninstall-audit-manager.sh`) and its `--delete-kafka-topics`/`--keep-pvs` flags are operationally significant — worth surfacing in an entity page under deployment shape.
- The distinction between `helm uninstall` (incomplete teardown) and the bundled script (full teardown) is a non-obvious operational footgun that the entity or playbook pages should carry explicitly.
- SQL query patterns in the runbook reveal the indexed fields on `audit_events`: `actor_id`, `occurred_at`, `resource_type`, `resource_id`, `trace_id`, `outcome` — useful for the entity data model section without mirroring the schema.
- Hash-chaining for tamper evidence is explicitly deferred to a future release; this is a known gap worth tracking if compliance is a requirement.
