---
title: 'Audit Manager: Deployment Guide'
type: source
slug: source-gitbook-platform-platform-services-audit-manager-deployment
sources:
  - gitbook/platform/platform-services/audit-manager/deployment.md
related:
  - entity-openg2p-deployment
  - entity-postgres-init
tags:
  - audit-manager
  - deployment
  - kubernetes
  - helm
  - kafka
  - postgres
  - docker
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: ed70aeb16d027b21d025e4a4dd3da73ec2844ec5248a0dd7d630c5fd5392459a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/deployment.md` — the official deployment guide for the OpenG2P Audit Manager service.

## Summary

The Audit Manager can be run locally via a single `docker compose up --build` command that starts Postgres, KRaft-mode Kafka, and the service on port 8000. For Kubernetes, it is installed via the `openg2p/openg2p-audit-manager` Helm chart, which provisions a `postgres-init` subchart, a Kafka topic-init Job, a ConfigMap, a Deployment with init-container readiness gating, a ClusterIP Service, an Istio VirtualService, and an HPA (2–12 replicas by default). Configuration is layered: environment variables override a YAML config file, which overrides built-in defaults. The service has no built-in authentication or per-caller authorisation; it expects to be deployed behind Istio or an API gateway enforcing mTLS or JWT. Retention defaults to 84 months (7 years) and is managed by a partition maintainer job configurable via Helm values.

## Key claims

- `docker compose up --build` starts Postgres, Kafka (KRaft single-node), and the audit-manager; the API is available at `http://localhost:8000/v1/auditmanager/`.
- The Helm chart provisions resources in a defined order via hook weights: postgres-init (weight 0), Kafka topic-init Job (weight 10), ConfigMap, Deployment, Service, Istio VirtualService, HPA.
- The Kafka topic-init Job creates `openg2p.audit.events` and `openg2p.audit.dlq`; it is idempotent and can grow partition counts on `helm upgrade`.
- `helm uninstall` does **not** drop the Postgres database/role, delete Kafka topics, or remove leftover hook Jobs; a bundled `scripts/uninstall-audit-manager.sh` is required for full teardown.
- Configuration priority order: environment variables (using `__` as nested delimiter) > YAML config file at `$CONFIG_PATH` > built-in defaults in `src/audit_manager/config.py`.
- Default partition retention is 84 months (7 years), configurable via `auditManager.appConfig.database.partitionRetentionMonths`.
- In-process ingest queue is bounded (`AUDIT_MANAGER__INGEST__QUEUE_MAX_SIZE`, default 10 000); a full queue returns 503 with a backpressure log message.
- The Deployment uses a `postgres-checker` initContainer that blocks startup until Postgres is reachable, plus startup/liveness/readiness probes on `/v1/auditmanager/health`.
- The service DB user requires only `CONNECT`, `USAGE`, `INSERT`, `SELECT`; a separate read-only role is recommended for compliance investigators.
- The `details` JSONB column may carry structured PII (field diffs, resource amounts); access should be restricted to compliance/investigator roles.
- Cryptographic hash-chaining for tamper evidence is explicitly noted as a planned future release feature, not present in the current version.
- Authentication is not built in; direct internet exposure of the service is not supported.

## Terminology introduced

- **KRaft** — Kafka Raft mode (no ZooKeeper), used in the local Docker Compose setup.
- **topicInit Job** — a Helm hook Job that creates the audit event and DLQ Kafka topics idempotently.
- **postgres-checker initContainer** — an init container in the Deployment that gates pod startup on Postgres reachability.
- **`openg2p.audit.events`** — the primary Kafka topic for audit events.
- **`openg2p.audit.dlq`** — the dead-letter queue Kafka topic for schema-invalid or unprocessable events.
- **`partitionRetentionMonths`** — the Helm/config knob controlling how long time-partitioned audit data is retained.

## Cross-references

- Audit Manager functional specifications (referenced for PII handling detail)
- OpenG2P `common` and `postgres-init` Helm charts (required prerequisites)
- Istio VirtualService (used as the ingress/auth layer)
- `scripts/uninstall-audit-manager.sh` (full teardown utility in the audit-manager repo)
- `config/default.yaml` and `helm/openg2p-audit-manager/values.yaml` (full configuration references)

## Notes for synthesis

- The security model is explicitly "deploy behind Istio/gateway" — any entity page for the Audit Manager should flag that it has no built-in authn/authz and is not safe for direct internet exposure.
- Hash-chaining / cryptographic non-repudiation is noted as a future release feature; synthesis should not claim it exists today.
- The uninstall script's `--keep-pvs` flag hints that some deployments retain audit PVs across reinstalls for compliance continuity — worth noting in the entity's deployment shape section.
- The DLQ pattern (malformed events dropped to `openg2p.audit.dlq`, main pipeline unblocked) is a key operational characteristic that synthesis should carry into the entity page.
