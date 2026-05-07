---
title: Approval Workflow Engine (AWE)
type: concept
slug: concept-approval-workflow
sources: []
related:
  - concept-openg2p-platform
  - concept-openg2p-modules
  - concept-openg2p-security
  - concept-audit-trail
  - concept-iam-rbac
tags:
  - approval
  - workflow
  - awe
  - policy
  - stages
  - rbac
  - escalation
  - delegation
  - segregation-of-duties
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_urls: []
---
## Definition

The Approval Workflow Engine (AWE) is a standalone OpenG2P platform service that manages configurable multi-stage approval workflows for caller modules. A **policy** is a versioned, multi-stage blueprint bound to an artifact type (e.g., `registry.change_request`); each stage carries one or more approver rules and a quorum mode. Stages execute sequentially by default but can be grouped into parallel sets. AWE is caller-agnostic: modules submit an artifact for approval; AWE drives the policy lifecycle, assigns tasks to approvers, and notifies callers of state transitions via webhooks. Key capabilities include: SLA escalation with configurable on-breach actions (escalate, auto-approve, auto-reject), out-of-office delegation with defined time windows, conditional stage skipping via JSONLogic expressions, segregation-of-duties enforcement (self-approval prevention, repeat-approver prohibition across stages), non-blocking observer rules, and required-approver designations with must-approve semantics. AWE deliberately owns policies while callers remain policy-agnostic.

## Where it appears

- [[source-gitbook-platform-platform-services-approval-workflow-engine-readme]] — platform-level positioning; Registry change requests and PBMS disbursements as the first documented callers; narrow scope is explicit
- [[source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications]] — policy model detail: versioned policies, stage modes, lifecycle state machine, webhook notification contract
- [[source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture]] — design rationale: standalone service vs per-module logic; why Camunda and Flowable were rejected; policy-agnostic caller contract
- [[source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry]] — integration design for Registry change requests as the first concrete AWE caller; change request flow wired through AWE
- [[source-gitbook-platform-platform-services-approval-workflow-engine-scenarios]] — catalog of modelled approval patterns across seven categories (stage shapes, decision modes, approver resolution, conditional flows, SLA handling, people patterns, advanced)
- [[source-gitbook-platform-platform-services-approval-workflow-engine-api-reference]] — FastAPI-generated OpenAPI spec at base path `/v1/awe/`; CI-regenerated on every `src/`-touching push
- [[source-gitbook-platform-platform-services-approval-workflow-engine-deployment]] — Helm chart; Keycloak integration; full configuration reference; operational runbook
- [[source-gitbook-platform-platform-services-approval-workflow-engine-testing]] — hermetic pytest smoke tests; no external infrastructure required; full FastAPI app over in-process ASGI transport
- [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-parallel-stages]] — configuring parallel stage groups
- [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-conditional-skip]] — JSONLogic expressions for conditional stage skipping
- [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-sla-escalation]] — SLA duration and on-breach action configuration
- [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-delegation]] — out-of-office delegation with time windows
- [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-segregation-of-duties]] — self-approval prevention and repeat-approver prohibition as policy-level flags

## Variants and decisions

- **Standalone service vs per-module logic**: AWE was explicitly designed as a standalone service rather than embedding approval logic in Registry or PBMS. Rationale: different modules need the same approval patterns; centralising them avoids duplication and ensures a consistent audit trail. The design trades deployment complexity (one more service) for reuse and auditability.
- **Camunda/Flowable rejected**: Both BPMN engines were evaluated and rejected. Reasons are documented in [[source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture]] but not surfaced as prose in the source summary.
- **Policy versioning**: Policies are versioned; a new version is drafted and activated rather than mutating the active policy in place. This preserves audit integrity for in-flight approvals that were submitted under a previous version.
- **Parallel vs sequential**: Sequential is the default; parallel stage groups are opt-in using a "Parallel group" field on each stage. This gives policy authors fine-grained control without requiring DAG modelling for simple linear cases.
- **AWE_ADMIN role for privileged operations**: Reassigning stuck tasks and managing delegations require the `AWE_ADMIN` Keycloak role. Regular approvers cannot perform these operations.

## Related concepts

- [[concept-audit-trail]] — every AWE decision is an auditable event
- [[concept-iam-rbac]] — approver rules reference Keycloak roles; AWE_ADMIN for privileged operations
- [[concept-openg2p-security]] — segregation-of-duties controls; self-approval prevention
