---
title: Audit Manager — Deployment
type: source
slug: source-gitbook-platform-platform-services-audit-manager-deployment
sources:
  - gitbook/platform/platform-services/audit-manager/deployment.md
related:
  - >-
    source-gitbook-platform-platform-services-audit-manager-functional-specifications
  - entity-audit-manager
tags:
  - audit-manager
  - deployment
  - helm
  - kafka
  - kubernetes
  - operational-runbook
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: a78f73618b16ee67d8a40a43402a3bc6d54a19426f300778b0079862e234dd52
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/deployment.md` — the official deployment guide for the Audit Manager platform service.

## Summary

This guide covers the full deployment lifecycle of the Audit Manager: local development via Docker Compose (Postgres + KRaft Kafka + service, API on port 8000), and Kubernetes installation via a Helm chart published to the OpenG2P GitLab chart catalogue (not the GitHub Helm repo). The chart provisions database and Kafka topics via ordered Helm hooks before starting the workload, and exposes the service through Istio. Configuration is layered across environment variables, a YAML file, and Helm values. The guide also includes a detailed operational runbook with SQL patterns for incident investigation, troubleshooting steps for the three most common failure modes, and an uninstall script (`scripts/uninstall-audit-manager.sh`) that handles teardown of Helm resources, Postgres DB/role, Kafka topics, PVCs, and PVs. Security is explicitly delegated to Istio/API gateway; the service itself has no built-in authentication or per-caller authorization.

## Key claims

- Docker Compose starts Postgres, Kafka (KRaft single-node), and the service; the API is at `http://localhost:8000/v1/auditmanager/` and a health endpoint is available at `/health`.
- The Helm chart is published to the **GitLab** catalogue (`https://gitlab.com/api/v4/projects/84460547/packages/helm/stable`), not the GitHub `openg2p-helm` repo; the numeric project ID is required because the encoded-path form breaks Rancher.
- Helm hook ordering: `postgres-init` subchart runs at weight 0, Kafka topic init Job runs at weight 10, then the Deployment starts with a `postgres-checker` initContainer blocking until the DB is reachable.
- The chart creates two Kafka topics: `openg2p.audit.events` (primary) and `openg2p.audit.dlq` (dead-letter queue); topic init is idempotent and can grow partition counts on upgrade.
- Default partition retention is 84 months (7 years), configurable via `auditManager.appConfig.database.partitionRetentionMonths`.
- The in-process ingest queue (default max 10,000 entries) provides backpressure; a full queue causes 503 responses, not data loss.
- `helm uninstall` does **not** drop the Postgres DB/role or Kafka topics; a bundled shell script (`scripts/uninstall-audit-manager.sh`) handles full teardown including optional Kafka topic deletion and PV management.
- The service has no built-in authentication or authorisation; Istio / API gateway layer is required for service-to-service auth (JWT or mTLS).
- The DB role needs only `CONNECT`, `USAGE`, `INSERT`, `SELECT`; a separate read-only role is recommended for compliance investigators.
- Tamper evidence (hash-chaining) is not implemented in this release; noted as a future capability.
- The `details` JSONB column may carry PII (e.g. field diffs); access should be restricted to compliance/investigators.
- Six indexed SQL query patterns are documented for incident investigation: by actor, by resource, by outcome, by trace ID, by structured JSONB field, and by JSONB numeric value.

## Terminology introduced

- **KRaft** — Kafka's Raft-based metadata mode (no ZooKeeper), used in the single-node local dev setup.
- **topicInit Job** — a Helm hook Job (weight 10) that idempotently creates and grows Kafka partitions for the audit topics.
- **postgres-checker** — initContainer in the Deployment that blocks startup until the Postgres DB is reachable.
- **DLQ (`openg2p.audit.dlq`)** — dead-letter queue Kafka topic where the consumer routes schema-invalid or malformed audit events.
- **`openg2p.audit.events`** — primary Kafka topic for audit event ingestion.
- **`openg2p-audit-consumer`** — Kafka consumer group name used by the Audit Manager service.
- **partition maintainer** — internal scheduled process (runs hourly by default) that enforces partition retention policy.
- **`--delete-kafka-topics` / `--keep-pvs`** — flags on the uninstall script controlling scope of teardown.

## Cross-references

- OpenG2P `common` and `postgres-init` Helm charts (shared platform infrastructure)
- Istio VirtualService (routing `/v1/auditmanager/` to the ClusterIP Service)
- `commons-postgresql` (shared Postgres Helm release)
- `commons-kafka` (shared Kafka Helm release)
- GitLab chart catalogue (`openg2p/charts`, project ID 84460547)
- Functional specifications page for Audit Manager (PII handling referenced)
- Publishing to GitLab guide (helm-docker-versioning-and-ci)
- AWE uninstaller (noted as sharing the same flag style as the audit-manager uninstaller)

## Notes for synthesis

- The Helm chart being on GitLab (not GitHub) is a notable divergence from the rest of the OpenG2P Helm ecosystem; entity page for Audit Manager and the Helm entity page should flag this clearly.
- The security model is explicitly "no auth at the service layer — delegate to Istio" which is different from modules that embed IAM checks; entity synthesis should contrast this.
- The uninstall script's `--keep-pvs` flag hints that some deployments may store long-retained audit data on PVs and intend to reattach them — worth noting in the entity's deployment shape section.
- Hash-chaining for tamper evidence is called out as a known gap in this release; worth tracking in research-queue if compliance requirements surface.
- The operational runbook SQL patterns assume the `audit_events` table is directly queryable (no abstraction layer), which implies investigators have direct Postgres access — a deployment/security consideration.
