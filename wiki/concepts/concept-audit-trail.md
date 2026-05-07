---
title: Audit Trail (Audit Manager)
type: concept
slug: concept-audit-trail
sources:
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-apis/README.md
related:
  - concept-openg2p-security
  - concept-iam-rbac
  - concept-approval-workflow
  - concept-openg2p-modules
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-apis
tags:
  - audit
  - compliance
  - cloudEvents
  - kafka
  - middleware
  - registry
  - dlq
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
---
## Definition

OpenG2P provides a centralised Audit Manager service that captures significant platform actions as structured, tamper-evident events. Every event is a CloudEvents v1.0 envelope with a canonical set of required fields; the `data` block always carries `subject_id`, `action`, and `actor`. Events are published to a Kafka topic (`openg2p.audit.events`) and consumed by the Audit Manager FastAPI service, which persists them in PostgreSQL. A dead-letter queue (`openg2p.audit.dlq`) handles failed event delivery. On the Registry side, an `AuditMiddleware` registered in the Staff Portal API emits one CloudEvent per API call in a fire-and-forget pattern (`asyncio.create_task`), meaning audit emission does not block API response latency. The audit trail is an opt-in feature: the `global.auditEnabled` Helm flag controls whether the middleware is active, and `global.auditManagerUrl` points to the Audit Manager instance. Audit middleware is available from Staff Portal API version 1.1.x onward.

## Where it appears

- [[source-gitbook-platform-platform-services-audit-manager-functional-specifications]] — CloudEvents v1.0 schema; required envelope and data fields; Kafka topic architecture; DLQ pattern for failed delivery
- [[source-gitbook-platform-platform-services-audit-manager-api-reference]] — CI-generated FastAPI OpenAPI spec; regenerated on every `src/`-touching push
- [[source-gitbook-platform-platform-services-audit-manager-deployment]] — Helm chart provisioning Postgres (via `postgres-init` subchart), Kafka topics, FastAPI/Uvicorn service, and Keycloak integration
- [[source-gitbook-platform-platform-services-audit-manager-integration-with-registry-audit-middleware]] — `AuditMiddleware` in Staff Portal API main.py; registered after `AuthMiddleware`; fire-and-forget via `asyncio.create_task`
- [[entity-openg2p-registry-gen2-deployment]] — `global.auditEnabled` flag; `global.auditManagerUrl`; feature note that audit middleware is available from staff-portal-api 1.1.x

## Variants and decisions

- **Opt-in audit**: Audit middleware is not active by default in the Registry Helm chart. Operators must explicitly enable it. This is pragmatic for environments that do not deploy a standalone Audit Manager, but means audit trails are absent in default installs.
- **Fire-and-forget emission**: `asyncio.create_task` emits audit events without blocking the API response. The implication: if the Kafka producer fails silently, audit events may be lost. The DLQ mitigates this at the consumer side but does not provide end-to-end delivery guarantees.
- **CloudEvents portability**: Using CloudEvents v1.0 makes audit events portable to external audit consumers that understand the standard envelope, not just the OpenG2P Audit Manager. This enables integration with third-party SIEM or compliance systems.
- **Version gate**: Audit middleware landed in staff-portal-api 1.1.x. Deployments pinned to 1.0.x do not have the middleware available. Operators upgrading to enable auditing must also upgrade the staff-portal-api image.

## Related concepts

- [[concept-openg2p-security]] — audit trail as a security and compliance NFR
- [[concept-approval-workflow]] — AWE decisions produce auditable events
- [[concept-iam-rbac]] — actor identity is resolved from the Keycloak token and included in every audit event
