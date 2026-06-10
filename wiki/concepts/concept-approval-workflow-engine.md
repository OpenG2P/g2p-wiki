---
title: Approval Workflow Engine (AWE)
type: concept
slug: concept-approval-workflow-engine
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/awe/src/awe/controllers/__init__.py
  - raw/repos/awe/src/awe/controllers/admin.py
  - raw/repos/awe/src/awe/controllers/delegation.py
  - raw/repos/awe/src/awe/controllers/policy.py
related:
  - entity-awe
  - concept-openg2p-platform
  - concept-iam-rbac
  - concept-openg2p-modules
  - entity-national-social-registry
  - entity-farmer-registry
tags:
  - approval
  - workflow
  - awe
  - platform-services
  - policy
  - versioning
  - keycloak
  - webhook
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/src/awe/controllers/admin.py
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/src/awe/controllers/delegation.py
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/src/awe/controllers/policy.py
---
## Definition

The Approval Workflow Engine (AWE) is a platform-level, caller-agnostic multi-stage approval service for OpenG2P modules. Any module that requires human approval of an artifact — a change request, a payment batch, a beneficiary record — submits the artifact ID and a context JSON snapshot to AWE; AWE resolves which approvers are required at each stage by querying Keycloak for role and group membership, creates tasks, tracks decisions (approve / reject / abstain), and fires signed webhook callbacks to the caller on every state transition. Administrators define versioned approval blueprints (policies) with sequential or parallel stages, quorum modes (any / all / threshold), SLA hours with configurable breach actions, conditional skip expressions (JSONLogic), escalation rules, required-approver flags, and segregation-of-duties controls. Callers are policy-agnostic: they submit artifacts and receive webhooks without knowing who the approvers are or how the policy is structured.

## Where it appears

- [[entity-awe]] — full entity description: data model, public surface, rationale, deployment shape
- [[source-gitbook-platform-platform-services-approval-workflow-engine-readme]] — AWE platform-services overview
- [[source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications]] — full functional contract: policy model, stage types, quorum modes, SLA/escalation, delegation, segregation of duties
- [[source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture]] — design rationale: why a dedicated service (not per-module), why not Camunda/Flowable, why Keycloak for resolver
- [[source-gitbook-platform-platform-services-approval-workflow-engine-api-reference]] — REST surface reference (`/v1/awe/`); auto-generated from FastAPI on each CI push
- [[source-gitbook-platform-platform-services-approval-workflow-engine-scenarios]] — 33-scenario reference catalog grouped by seven themes (stage shapes, decision modes, approver resolution, conditional flows, SLA, segregation of duties, observer patterns)
- [[source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry]] — design (not yet implemented as of June 2025) for integrating AWE as the approval engine for Registry change requests
- How-to guides: [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-delegation]], [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-sla-escalation]], [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-conditional-skip]], [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-segregation-of-duties]], [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-parallel-stages]], [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-required-approver]]

## Variants and decisions

**One deployment per module (architectural constraint).** Each OpenG2P module that uses AWE runs its own AWE instance. This keeps policy namespaces, approval histories, webhook configuration, and SLA settings fully isolated. The AWE README states this constraint explicitly. It is not an operator choice.

**Policy versioning with snapshot binding.** Approval requests bind to the `(policy_key, version)` snapshot at submission time. Activating a new policy version does not invalidate in-progress requests running under a prior version. The `simulate` endpoint lets admins preview approver resolution against a sample context before activating a policy — validating a draft before it goes live.

**Keycloak as the approver directory (not a local user store).** AWE resolves `role:` and `group:` approver rules by calling Keycloak's admin REST API at task-creation time via a service account (`awe-admin-resolver`). This avoids AWE maintaining a separate user/group directory and keeps approver lists current with whatever the organisation's IAM holds. The service account requires `view-users`, `view-clients`, and `query-groups` realm-management roles in Keycloak.

**Camunda/Flowable rejected.** Standard BPMN engines were considered and explicitly rejected. The technical architecture source explains the reasons: AWE's sequential/parallel-stage model is simpler than full BPMN graph execution, BPMN engines introduce heavy Java infrastructure dependencies, and the policy-as-data model (versioned JSON blueprints) is a better fit for OpenG2P's operator audience (who configure policies via a UI, not XML).

**Webhook delivery with backoff and retry.** AWE tracks each webhook delivery attempt in a `WebhookDelivery` table: `pending → delivered / failed / exhausted`. Failed deliveries retry with backoff (managed by `next_attempt_at`). Exhausted deliveries can be manually retried via the admin endpoint. This makes the async callback model auditable and recoverable.

**Integration with Registry is design-phase only (as of June 2025).** The Registry currently manages its own `PENDING → APPROVED → REJECTED` change-request flow internally. The integration design in [[source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry]] replaces this with AWE-orchestrated approvals, but the implementation was not yet deployed in the June 2025 sources.

## Related concepts

- [[concept-iam-rbac]]
- [[concept-openg2p-platform]]
- [[concept-openg2p-modules]]
