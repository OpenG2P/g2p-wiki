---
title: Audit Manager — Deployment Guide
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
  - kubernetes
  - operations
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 145157cda58ba4e5cfbe8bd226f93b0418156df74602657a4dfd13740fbced69
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/deployment.md` — the deployment guide for the Audit Manager service, covering local Docker Compose setup, Helm chart installation on Kubernetes, full configuration reference, operational runbook, and security considerations.

## Summary

The Audit Manager deploys as a single FastAPI (uvicorn) service backed by PostgreSQL and Kafka. Local development requires only `docker compose up --build`, which starts all three dependencies together. For Kubernetes, the service is published to the shared OpenG2P Helm repository (`openg2p/openg2p-audit-manager`) and depends on two sibling subcharts (`postgres-init` and a Kafka topic init Job) that run as Helm hooks before the main workload. Configuration is layered — environment variables override a YAML config file, which overrides built-in defaults; the chart exposes the full config surface via `auditManager.appConfig.*`. The chart provisions a Deployment with rolling updates, an HPA (CPU-based, 2–12 replicas by default), an Istio VirtualService, and a startup sequence via an `initContainer` that blocks until Postgres is reachable. A lifecycle hook (`preStop` sleep + `drainTimeoutSeconds`) ensures queued events are flushed to Kafka before a pod terminates. Uninstallation requires a bundled script (`scripts/uninstall-audit-manager.sh`) because `helm uninstall` does not drop the Postgres database, Kafka topics, or leftover hook Jobs.

## Key claims

- Local startup: `docker compose up --build` starts Postgres, Kafka (KRaft single-node), and the audit-manager; API available at `http://localhost:8000/v1/auditmanager/`.
- Kubernetes install uses `helm install audit-manager openg2p/openg2p-audit-manager` from `https://openg2p.github.io/openg2p-helm`.
- Chart provisioning order: (1) `postgres-init` subchart creates DB + user, (2) Kafka topic init Job creates `openg2p.audit.events` and `openg2p.audit.dlq` (idempotent, Helm hook weight 10), (3) ConfigMap, (4) Deployment, (5) ClusterIP Service + Istio VirtualService, (6) HPA.
- The `topicInit` Job is idempotent — creates topics if missing and grows partition count if below target; can be disabled (`topicInit.enabled: false`) when topics are managed externally (e.g. Strimzi).
- Configuration layering: env vars (using `__` as nested delimiter) > YAML config file (`$CONFIG_PATH`) > built-in defaults in `src/audit_manager/config.py`.
- Default partition retention is 84 months (7 years), set via `AUDIT_MANAGER__DATABASE__PARTITION_RETENTION_MONTHS`.
- In-process queue default bound is 10,000 events; a full queue returns `503` with error code `AUD-004` (backpressure).
- Pod shutdown grace: `terminationGracePeriodSeconds: 60`, `preStop` sleep 5 s, drain timeout 30 s, consumer stop timeout 10 s — these must be kept in sync if any is raised.
- `helm uninstall` does NOT drop the Postgres DB/role, Kafka topics, or hook Jobs; use `scripts/uninstall-audit-manager.sh` for full teardown.
- The uninstall script supports `--dry-run`, `--yes` (non-interactive), and `--delete-kafka-topics` flags.
- Dropped events are logged at ERROR level with their id (never payload); a pod killed by OOM loses its queue silently.
- Security: no built-in authn/authz — must be deployed behind Istio or an API gateway; the service DB user needs only `CONNECT, USAGE, INSERT, SELECT`; `details` JSONB column may contain PII and should be access-restricted.
- Tamper evidence (hash-chaining) is explicitly scoped to a future release.
- License: MPL-2.0.

## Terminology introduced

- **`openg2p.audit.events`** — the primary Kafka topic for audit events.
- **`openg2p.audit.dlq`** — the Kafka dead-letter queue topic for schema-invalid events.
- **`openg2p-audit-consumer`** — the Kafka consumer group name used by the Audit Manager.
- **`AUD-004`** — error code for in-process queue full / backpressure condition, returned as 503.
- **`AUD-005`** — error code logged when the service is stopping and rejecting new events.
- **`topicInit`** — Helm subchart Job that idempotently creates/grows Kafka topics (hook weight 10).
- **`postgres-init`** — Helm subchart that creates the `auditmanager` Postgres DB and user (hook weight 0).
- **`drainTimeoutSeconds`** — the time (default 30 s) the service waits on shutdown to flush its in-process queue to Kafka.
- **`partitionRetentionMonths`** — config knob controlling how long monthly Postgres partitions are kept before the partition maintainer drops them.

## Cross-references

- Audit Manager (entity being deployed)
- OpenG2P Helm repository (`https://openg2p.github.io/openg2p-helm`)
- Istio (used as the API gateway / service mesh layer for authn)
- PostgreSQL (`commons-postgresql` as the shared Postgres release name)
- Kafka (`commons-kafka` as the shared Kafka release name)
- `postgres-init` chart (OpenG2P common chart for DB provisioning)
- Strimzi (mentioned as an alternative Kafka topic management approach)
- Rancher (UI path for adding the Helm repository)
- CI pipeline / helm-docker-versioning (cross-linked from the Helm install hint)
- Audit Manager technical architecture page (cross-linked for the "Stopping a pod" lifecycle detail)
- Audit Manager functional specifications page (cross-linked for PII handling detail)

## Notes for synthesis

- The security section explicitly states this service has no built-in authentication or per-caller authorization — this is a significant operational constraint that entity synthesis should surface prominently.
- The tamper-evidence (hash-chaining) note is a forward-looking statement about a future release, not a current capability; synthesis must not present it as implemented.
- The `details` JSONB column carrying PII connects to the data model; entity synthesis should flag access-control requirements on that column.
- The shutdown lifecycle (grace period / drain timeout / consumer stop timeout interdependency) is a non-obvious operational constraint worth capturing in deployment shape notes.
- The `uninstall-audit-manager.sh` script's existence and necessity implies that standard Helm lifecycle management is insufficient — a noteworthy operational gap worth calling out in entity page deployment shape.
