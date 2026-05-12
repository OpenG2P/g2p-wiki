---
title: Approval Workflow Engine (AWE)
type: concept
slug: concept-approval-workflow-engine
sources:
  - source-gitbook-platform-platform-services-approval-workflow-engine-readme
  - >-
    source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications
  - >-
    source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture
  - >-
    source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry
  - >-
    source-gitbook-platform-platform-services-approval-workflow-engine-deployment
related:
  - concept-openg2p-modules
  - concept-openg2p-platform
  - concept-iam-rbac
  - entity-openg2p-registry-gen2-apis
tags:
  - approval-workflow
  - platform-services
  - AWE
  - orchestration
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
confidence: high
source_urls:
  - null
  - null
  - null
  - null
  - null
---
## Definition

The Approval Workflow Engine (AWE) is a standalone OpenG2P platform service that provides configurable multi-stage approval orchestration for caller modules. A **policy** is a versioned, multi-stage blueprint bound to an artifact type (e.g. `registry.change_request`). Each stage carries one or more approver rules and a quorum mode; stages execute sequentially or in parallel groups assigned the same group number. AWE is deliberately narrow in scope: it orchestrates approvals and nothing else. Caller modules register artifact types and submit approval requests; AWE handles stage sequencing, quorum evaluation, SLA tracking, delegation, observer notification, task reassignment, and webhook callbacks. Callers remain policy-agnostic — they contain no approval logic. AWE exposes its API under `/v1/awe/` (FastAPI; CI-regenerated OpenAPI spec) and deploys via Helm chart with Keycloak integration for role-based approver resolution.

The Registry is AWE's first concrete caller, integrated at the Change Request machinery — every staged registry mutation passes through AWE for approval. PBMS disbursements are the planned next caller. Camunda and Flowable were evaluated and rejected; the AWE technical architecture document records the decision rationale (see [[source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture]]).

## Where it appears

- [[source-gitbook-platform-platform-services-approval-workflow-engine-readme]] — AWE overview, scope, and caller model
- [[source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications]] — Policy model, stage modes, lifecycle, webhooks
- [[source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture]] — Design rationale; why standalone; why not Camunda/Flowable
- [[source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry]] — Registry as first caller; Change Request integration design
- [[source-gitbook-platform-platform-services-approval-workflow-engine-api-reference]] — `/v1/awe/` OpenAPI spec
- [[source-gitbook-platform-platform-services-approval-workflow-engine-deployment]] — Helm deployment, Keycloak integration, configuration reference
- [[source-gitbook-platform-platform-services-approval-workflow-engine-scenarios]] — Catalog of approval patterns AWE can model
- [[entity-openg2p-registry-gen2-apis]] — Change request lifecycle (`PENDING → APPROVED / REJECTED`) that AWE governs

## Variants and decisions

- **Sequential vs parallel stages**: stages in the same `parallel_group` number activate simultaneously; stages in different groups execute sequentially. Enables independent approval tracks that must all complete before proceeding.
- **Approver resolution**: approvers can be designated by Keycloak role (including client roles), specific user, or other rule types. Observers are configured identically to approver rules but with the rule kind set to `observer`, which makes them non-blocking.
- **Required approvers**: specific rules within a stage can be marked "must-approve"; the stage passes only if those rules are satisfied regardless of quorum.
- **Conditional skip**: stages can be conditionally skipped via a JSONLogic expression evaluated against request context, enabling branching workflow paths without separate policies.
- **SLA escalation**: each stage can carry an SLA duration in hours; on breach, a configurable `on_breach` action fires.
- **Delegation**: out-of-office delegation links an absent user to a substitute for a defined time window; newly assigned tasks during the window are automatically redirected.
- **Segregation of duties**: self-approval and repeat-approver-across-stages can be independently forbidden at the policy version level.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-platform]]
- [[concept-iam-rbac]]
- [[entity-openg2p-registry-gen2-apis]]
