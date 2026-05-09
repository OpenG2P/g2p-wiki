---
title: Approval Workflow Engine (AWE)
type: concept
slug: concept-approval-workflow-engine
sources: []
related:
  - concept-openg2p-modules
  - concept-openg2p-platform
  - concept-openg2p-iam
  - entity-openg2p-registry-gen2-apis
tags:
  - awe
  - approval
  - workflow
  - platform-service
  - policy
  - multi-stage
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: medium
source_urls: []
---
## Definition

The Approval Workflow Engine (AWE) is a standalone OpenG2P platform service that handles configurable multi-stage human-in-the-loop approval workflows for caller modules. AWE owns policy lifecycle and task routing; the artefact being approved (a Registry change request, a PBMS disbursement) stays entirely in the caller's domain. A **policy** is a versioned, multi-stage blueprint bound to an artefact type (e.g. `registry.change_request`); each stage carries approver rules and a quorum mode. The first concrete integration is with the Registry change-request machinery. AWE is designed as a reusable platform primitive so any OpenG2P module can add approval logic without implementing its own workflow engine ([[source-gitbook-platform-platform-services-approval-workflow-engine-readme]]).

## Where it appears

- [[source-gitbook-platform-platform-services-approval-workflow-engine-readme]] — scope, positioning, and what AWE deliberately excludes
- [[source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications]] — policy model, stage modes, lifecycle (Draft → Published), webhooks
- [[source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture]] — design rationale: why standalone, why not Camunda/Flowable
- [[source-gitbook-platform-platform-services-approval-workflow-engine-deployment]] — deployment via Docker Compose or Helm; Keycloak integration; operational runbook
- [[source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry]] — how the Registry change-request machinery will integrate AWE as its first Caller
- [[source-gitbook-platform-platform-services-approval-workflow-engine-api-reference]] — OpenAPI spec at base path `/v1/awe/`; CI-regenerated from FastAPI app
- [[source-gitbook-platform-platform-services-approval-workflow-engine-scenarios]] — catalog of approval patterns AWE can model (7 categories)

## Variants and decisions

**Core model:**
- **Policy**: versioned blueprint with Draft → Published lifecycle. Bound to one artefact type. Multiple stages per policy.
- **Stage**: carries one or more approver rules and a quorum mode (any-one or all-must). Stages run sequentially by default; stages with the same `parallel group` number activate simultaneously ([[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-parallel-stages]]).
- **Task**: in-flight approval request for a specific artefact. Routes through stages collecting approver decisions.
- **Observers**: non-blocking watchers on a stage; configured identically to approver rules but do not affect quorum ([[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-observers]]).

**Segregation of duties controls**: The policy editor supports (a) forbidding self-approval — submitter cannot approve their own request — and (b) forbidding repeat approvers across stages. Both are flags on the policy version's metadata ([[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-segregation-of-duties]]).

**Conditional skip**: A JSONLogic expression on a stage determines whether that stage is skipped based on request context. Evaluated at runtime when the stage activates ([[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-conditional-skip]]).

**SLA escalation**: Stages can be configured with an SLA duration in hours; on breach, a configurable `on_breach` action fires (escalation, auto-reject, or notification) ([[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-sla-escalation]]).

**Out-of-office delegation**: An administrator creates a delegation record linking an absent user to a substitute with a defined time window. Newly assigned tasks during the window route to the substitute automatically ([[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-delegation]]).

**Why standalone (not per-module)?** The technical architecture explicitly rejected embedding approval logic in each module (would require each module to re-implement the same workflow mechanics) and also rejected Camunda/Flowable (too heavyweight, BPMN overhead for what is a focused routing service). AWE executes no business logic — it only routes tasks and collects decisions ([[source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture]]).

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-iam]]
- [[concept-openg2p-platform]]
