---
title: Approval Workflow Engine (AWE)
type: concept
slug: concept-approval-workflow-engine
sources: []
related:
  - concept-openg2p-platform
  - concept-openg2p-modules
  - entity-openg2p-registry-gen2-apis
tags:
  - approval-workflow
  - awe
  - platform-service
  - policy
  - multi-stage
  - registry
  - pbms
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: medium
source_urls: []
---
## Definition

The Approval Workflow Engine (AWE) is a platform-level OpenG2P service that provides configurable multi-stage approval workflows for any caller module — initially the Registry (change requests) and PBMS (disbursements). A **policy** is a versioned, multi-stage blueprint bound to an artifact type (e.g., `registry.change_request`). Each stage carries one or more approver rules and a quorum mode. Stages execute sequentially by default but can be configured to run in parallel via a shared "parallel group" number. AWE is deliberately narrow: it orchestrates who must approve what and in what sequence; it does not execute the underlying business action itself. Callers remain policy-agnostic — they submit artifacts to AWE and receive approval/rejection callbacks.

## Where it appears

- [[source-gitbook-platform-platform-services-approval-workflow-engine-readme]] — AWE service overview; scope and caller model
- [[source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications]] — policy model, stage modes, lifecycle, webhook design
- [[source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture]] — design rationale; why standalone service; why Camunda/Flowable were rejected
- [[source-gitbook-platform-platform-services-approval-workflow-engine-api-reference]] — OpenAPI spec rendered live from the FastAPI application; base path `/v1/awe/`
- [[source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry]] — integration design with the Registry's Change Request machinery
- [[source-gitbook-platform-platform-services-approval-workflow-engine-deployment]] — Helm chart and local Docker Compose deployment guide
- [[source-gitbook-platform-platform-services-approval-workflow-engine-scenarios]] — catalog of 7 approval-pattern categories AWE can model
- [[entity-openg2p-registry-gen2-apis]] — the Registry's change-request API surface that AWE integrates with

## Variants and decisions

- **Standalone service vs per-module logic**: AWE is a standalone microservice rather than logic embedded in Registry or PBMS. Rationale: approval logic is complex (SLA escalation, delegation, segregation of duties, parallel stages) and reusing it across modules avoids duplication and drift. Camunda and Flowable were evaluated and rejected — presumably for complexity or licensing reasons (sources mention the rejection; the rationale is in the technical architecture page).
- **Policy versioning**: Policies are versioned; a draft policy version is edited and then published. Published policies are immutable. This allows auditability of which policy version applied to each approval instance.
- **Quorum modes**: Each stage supports configurable quorum (e.g., any-one, all-required, threshold). A specific approver can be marked "required (must-approve)" — the stage does not pass without their vote regardless of quorum.
- **Segregation of duties**: Self-approval and repeat-approvers-across-stages can be independently forbidden per policy version. These are flags on the policy metadata, not per-stage settings.
- **SLA escalation**: Stages can carry an SLA duration (in hours). On breach, a configurable `on_breach` action fires (e.g., escalate to a different approver, auto-approve, auto-reject).
- **Out-of-office delegation**: An admin can create a delegation record linking an absent user to a substitute for a defined time window. Newly assigned tasks during the window route to the substitute.
- **Observer pattern**: Rules can be configured as `observer` kind, which disables the required-approval checkbox. Observers receive task notifications and can comment but cannot block or pass a stage.
- **Conditional skip**: A JSONLogic expression on a stage causes the stage to be skipped when the expression evaluates true against the request context. This enables policy branching without separate policies.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-modules]]
- [[concept-rpc-over-post-envelope]]
