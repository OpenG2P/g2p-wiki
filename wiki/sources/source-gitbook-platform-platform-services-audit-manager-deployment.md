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
  - kubernetes
  - docker-compose
  - kafka
  - postgres
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: efe99cf06f7f1e7fb0461caeb73f41135e66faaed733b64bbcae2b2619595717
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/audit-manager/deployment'
---
## Origin

GitBook documentation page at `platform/platform-services/audit-manager/deployment.md` in the OpenG2P documentation repository, covering local development through production Kubernetes deployment of the Audit Manager service.

## Summary

This page is the operational deployment reference for the Audit Manager service. It covers four paths: local Docker Compose (single command, starts Postgres + Kafka KRaft + service), running outside Docker (pip install + env vars + uvicorn), Kubernetes via the `openg2p/openg2p-audit-manager` Helm chart, and full teardown via a bundled uninstall script. The Helm chart provisions dependencies in a defined order: postgres-init subchart → Kafka topic init Job → ConfigMap → Deployment (with initContainer, probes, rolling update) → Service + Istio VirtualService → HPA. Configuration is layered (env vars override YAML which overrides built-in defaults). The page also provides a detailed operational runbook for the most common failure scenarios (503 backpressure, event loss, consumer lag, DLQ) and SQL query patterns for incident investigation. Security is explicitly deferred to the Istio/API gateway layer; the service itself has no built-in auth.

## Key claims

- Local development starts with `docker compose up --build`; the API is available at `http://localhost:8000/v1/auditmanager/` and health endpoint at `/v1/auditmanager/health`.
- The smoke-test POSTs a CloudEvents 1.0 envelope to `/v1/auditmanager/events` and expects `202 Accepted`.
- Helm chart is published at `https://openg2p.github.io/openg2p-helm` as `openg2p/openg2p-audit-manager`.
- The chart provisions resources in order: postgres-init DB creation (hook weight 0) → Kafka topic init Job (hook weight 10) → ConfigMap → Deployment → Service + Istio VirtualService → HPA.
- The Kafka topic init Job is idempotent — it creates topics if missing and grows partitions if below target; it can be disabled with `auditManager.topicInit.enabled: false` for externally managed topics.
- Default HPA range is 2–12 replicas (CPU-based); production example uses minReplicas 3, maxReplicas 12.
- Default partition retention is 84 months (7 years) via `AUDIT_MANAGER__DATABASE__PARTITION_RETENTION_MONTHS`.
- `helm uninstall` does NOT drop the Postgres database/role, delete Kafka topics, or remove hook Jobs; full teardown requires [`scripts/uninstall-audit-manager.sh`](https://github.com/OpenG2P/audit-manager/blob/develop/scripts/uninstall-audit-manager.sh).
- The uninstall script supports `--dry-run`, `--delete-kafka-topics`, `--keep-pvs`, and `--yes` flags.
- Configuration layering order (highest to lowest priority): environment variables (`__` as nested delimiter) → YAML config file at `$CONFIG_PATH` → built-in defaults in [`src/audit_manager/config.py`](https://github.com/OpenG2P/audit-manager/blob/develop/src/audit_manager/config.py).
- `terminationGracePeriodSeconds` is 60 with a 5 s `preStop` sleep, leaving 30 s for queue drain to Kafka and 10 s for consumer commit on shutdown.
- A pod killed by OOM or crash loses its in-process queue silently; check for `OOMKilled` or `Error` restart reasons.
- The service has no built-in authentication or per-caller authorisation; both are delegated to Istio/API gateway (JWT, mTLS).
- The DB user requires only `CONNECT`, `USAGE`, `INSERT`, `SELECT`; a separate read-only role is recommended for investigators.
- Hash-chaining for cryptographic non-repudiation is noted as a planned future feature, not present in the first release.
- Consumer lag growth is most commonly caused by Postgres health issues.
- Schema-invalid events are routed to the DLQ topic `openg2p.audit.dlq`; the consumer drops them so the main pipeline continues.
- The service is licensed under MPL-2.0.

## Terminology introduced

- **topicInit** — Helm chart sub-feature (a Kubernetes Job) that creates and idempotently manages Kafka topics on install/upgrade.
- **postgres-init** — shared OpenG2P Helm subchart (hook weight 0) that creates the database and DB user before the main workload starts.
- **DLQ (Dead Letter Queue)** — Kafka topic `openg2p.audit.dlq` where schema-invalid events are routed by the consumer.
- **drainTimeoutSeconds** — configuration parameter controlling how long a stopping pod has to flush its in-process queue to Kafka before shutdown.
- **partitionRetentionMonths** — configuration parameter controlling how long monthly Postgres partitions are retained before being dropped.
- **AUD-004 / AUD-005** — log error codes: AUD-004 is backpressure (queue full), AUD-005 is service stopping.
- **postgres-checker** — initContainer in the Deployment that blocks pod startup until the database is reachable.

## Cross-references

- Audit Manager (service being deployed)
- OpenG2P Helm repository (`openg2p/openg2p-audit-manager` chart)
- Kafka (KRaft single-node for dev; external cluster for production)
- PostgreSQL (`commons-postgresql` shared instance)
- Istio (VirtualService for routing; mTLS/JWT for auth)
- `postgres-init` subchart (shared OpenG2P chart)
- Strimzi `KafkaTopic` CR (mentioned as an alternative topic management approach)
- Technical architecture page (`technical-architecture.md#stopping-a-pod`) referenced for pod shutdown lifecycle detail
- Functional specifications page (`functional-specifications.md#pii-handling`) referenced for PII handling detail
- CI pipeline page (`releases/helm-docker-versioning-and-ci/ci-pipeline.md`) referenced for Rancher/Helm repo usage
- [`config/default.yaml`](https://github.com/OpenG2P/audit-manager/blob/develop/config/default.yaml) and [`helm/openg2p-audit-manager/values.yaml`](https://github.com/OpenG2P/audit-manager/blob/develop/helm/openg2p-audit-manager/values.yaml) and [`questions.yaml`](https://github.com/OpenG2P/audit-manager/blob/develop/helm/openg2p-audit-manager/questions.yaml) referenced as authoritative config references

## Notes for synthesis

- The security model is deliberately minimal at the service level and delegates entirely to the platform layer (Istio/gateway); this is a deliberate architectural decision worth capturing in the entity page rationale.
- The gap between `helm uninstall` and full teardown (database, topics, hook Jobs) is a notable operational footgun; worth flagging in the entity page.
- The runbook's SQL query patterns reveal the actual indexed columns (`actor_id`, `occurred_at`, `resource_type`, `resource_id`, `trace_id`, `outcome`) and confirm that `details` is a JSONB column — useful for entity data-model synthesis but should not be duplicated verbatim.
- Hash-chaining for non-repudiation is explicitly deferred to a future release; this is a known capability gap.
- The chart's shutdown sequence (terminationGracePeriodSeconds + preStop sleep + drain timeout + consumer stop timeout) is a nuanced interaction that the entity page's State and Lifecycle section should capture at a summary level.
- One pod at 1 CPU handles approximately 1,000 events/second; this is a concrete performance figure from the runbook that the entity page may want to record as an approximation.
