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
  - kubernetes
  - helm
  - kafka
  - postgres
  - security
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: ed70aeb16d027b21d025e4a4dd3da73ec2844ec5248a0dd7d630c5fd5392459a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/deployment
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/audit-manager/deployment.md`, covering local development, Kubernetes/Helm deployment, configuration, operational runbook, and security considerations for the Audit Manager service.

## Summary

The Audit Manager is deployed via a Helm chart (`openg2p/openg2p-audit-manager`) that provisions a Postgres database (via `postgres-init` subchart), Kafka topics (`openg2p.audit.events` and `openg2p.audit.dlq`), a FastAPI/Uvicorn service, and an Istio VirtualService. For local development, a single `docker compose up --build` starts the full stack. Configuration is layered: environment variables override a YAML config file, which overrides built-in defaults. The service is explicitly not self-authenticating — it relies on an Istio or API gateway layer for service-to-service auth. Default data retention is 84 months (7 years), configurable via `partitionRetentionMonths`. A bundled uninstall script handles teardown of resources that `helm uninstall` deliberately leaves behind (Postgres DB/role, Kafka topics).

## Key claims

- Local stack: `docker compose up --build` starts Postgres, Kafka (KRaft single-node), and the service; API is available at `http://localhost:8000/v1/auditmanager/`.
- Helm chart provisions resources in weighted hook order: Postgres DB init (weight 0) → Kafka topic init Job (weight 10) → ConfigMap → Deployment → Service + Istio VirtualService → HPA.
- The `topicInit` Job is idempotent — it creates topics if missing and grows partition count if below target; can be disabled (`topicInit.enabled: false`) for externally managed topics (e.g., Strimzi `KafkaTopic` CR).
- `helm uninstall` does NOT drop the Postgres DB/role, delete Kafka topics, or remove leftover hook Jobs; the bundled `scripts/uninstall-audit-manager.sh` performs full teardown.
- Configuration priority order: environment variables (using `__` as nested delimiter) > YAML config file at `$CONFIG_PATH` > built-in defaults in `src/audit_manager/config.py`.
- Default Kafka bootstrap: `kafka:9092`; default audit topic: `openg2p.audit.events`; default DLQ: `openg2p.audit.dlq`.
- Default in-process ingest queue bound: `10000`; a full queue causes `503` responses with backpressure log message.
- Deployment uses a `postgres-checker` initContainer to gate startup until the DB is reachable; probes run on `/v1/auditmanager/health`.
- HPA defaults: 2–12 replicas (CPU-based); production example sets min 3, max 12.
- Authentication is not built in — the service must be deployed behind Istio or an API gateway enforcing JWT or mTLS; direct internet exposure is not supported.
- The service DB user needs only `CONNECT`, `USAGE`, `INSERT`, `SELECT`; a separate read-only role is recommended for investigators since audit data is append-only.
- The `details` JSONB column may carry PII (e.g., field diffs in `changes[]`); access should be restricted to compliance/investigators.
- Hash-chaining for cryptographic non-repudiation is noted as a planned future capability, not present in this release.
- Operational runbook covers: 503 backpressure diagnosis, growing consumer lag, schema-invalid events landing in DLQ, incident investigation SQL patterns (by actor, resource, outcome, trace ID, JSONB details), growing Kafka partition count, and changing retention.

## Terminology introduced

- `topicInit` — Helm hook Job that idempotently creates/grows Kafka topics for the Audit Manager.
- `postgres-checker` — initContainer in the Audit Manager Deployment that blocks startup until Postgres is reachable.
- `openg2p.audit.events` — primary Kafka topic for audit event ingestion.
- `openg2p.audit.dlq` — dead-letter queue Kafka topic for schema-invalid events.
- `partitionRetentionMonths` — config knob controlling how long Postgres partitions are retained (default 84 months / 7 years).
- `ingest.queue_max_size` — in-process queue bound; when full, the service returns 503 with a backpressure log entry.

## Cross-references

- OpenG2P Audit Manager service (the subject of this guide)
- OpenG2P `common` Helm chart (prerequisite)
- OpenG2P `postgres-init` Helm chart (provisioning subchart)
- Istio / API gateway (required for authentication and service-to-service auth)
- Strimzi `KafkaTopic` CR (alternative Kafka topic management)
- Audit Manager functional specifications (PII handling section cross-referenced)
- `scripts/uninstall-audit-manager.sh` (full teardown script)
- `config/default.yaml` and `helm/openg2p-audit-manager/values.yaml` / `questions.yaml` (configuration references)

## Notes for synthesis

- The security section explicitly states authentication is out-of-scope for the service itself — this is a deliberate architectural boundary, not an omission. Entity synthesis should capture this as a design decision.
- Hash-chaining / cryptographic non-repudiation is flagged as a future release capability; entity page should note it as planned but absent.
- The uninstall script's `--keep-pvs` flag hint (retaining volumes with long-retained audit data for reattachment) implies operators may intentionally preserve audit data across reinstalls — worth surfacing in the entity's operational notes.
- The `openg2p-audit-consumer` consumer group name is embedded in the runbook SQL/CLI examples; entity synthesis should capture this as a named operational artefact.
