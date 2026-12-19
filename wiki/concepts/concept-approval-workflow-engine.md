---
title: Approval Workflow Engine (AWE) Pattern
type: concept
slug: concept-approval-workflow-engine
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/src/awe/controllers/__init__.py
  - raw/repos/awe/src/awe/controllers/admin.py
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/agents-registry/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/commons/README.md
related:
  - entity-awe
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-disability-registry
  - entity-pbms
  - entity-commons
  - concept-openg2p-modules
  - concept-openg2p-security
tags:
  - approval
  - workflow
  - awe
  - change-request
  - audit
  - rbac
  - webhook
  - policy
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/src/awe/controllers/admin.py
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

AWE (Approval Workflow Engine) is the OpenG2P generic multi-stage approval service. Any OpenG2P module that needs human approval for a business operation — a registry change request, a programme enrolment, an intake form submission — posts an artifact reference to AWE, specifying which policy governs it. AWE resolves approver stages from the named policy, dispatches tasks to individual approvers or groups, tracks decisions and quorum, and fires signed webhook callbacks to the caller on each state change. AWE is intentionally domain-agnostic: it knows nothing about registries or programmes; it only knows policies, stages, tasks, and decisions.

One AWE instance is deployed per module so that policy sets, database, and audit trails remain isolated — a Registry policy change cannot affect PBMS workflows and vice versa.

## Where it appears

**Callers:**
- **Registry Platform** — every change to a registrant record is routed through AWE as a change request. [[entity-agents-registry]] (transfers, status changes, qualification/assignment updates), [[entity-crop-sown-registry]] (Cluster record changes), [[entity-farmer-registry]] (farmer record changes) all wire AWE at install time via db-seed.
- **PBMS** — programme approvals and enrolment decisions. The [[entity-awe]] README explicitly names PBMS as a primary caller.
- **Intake form submissions** — intake form submissions to registries route through AWE for review before creating registry records.

**Notification lifecycle (via [[entity-commons]]):**
Novu email templates in `commons-base` define the AWE notification contract: `approval-stage-started`, `approval-task-expired`, `approval-stage-escalated`, `approval-task-reassigned`, `approval-request-approved`, `approval-request-rejected`, `approval-request-cancelled`. Application services fire these by name; commons holds the template content.

**Direct service:**
- [[entity-awe]] — full service implementation: policy CRUD, request submit, task claim/decide, delegation, admin audit log, webhook delivery with retry

**AWE wiring at install time:**
The db-seed step in each domain registry writes the AWE callback secret to the shared AWE database in `commons-services`. In production, approval policies and approver assignments are configured via AWE's admin portal. Sample policies and demo approvers are loaded only when `loadSampleData: true`.

## Variants and decisions

**Policy versioning — DRAFT → ACTIVE:**
Policies are immutable once active. Editing creates a new DRAFT version; the old version stays ACTIVE until explicitly deactivated. In-flight requests are pinned to the policy version active at submission time, so a mid-stream policy change does not retroactively alter open approvals.

**Task claim-before-decide:**
Approvers must claim a task before recording a decision. This prevents race conditions when multiple approvers race to act on the same task. A `decide` call without a prior `claim` returns an error.

**Multi-mode approval stages:**
Stages support `ANY` (any approver decides), `ALL` (every approver must decide), and quorum (`mode_value` fraction). `skip_if` conditions allow stages to be bypassed at runtime; `on_empty` controls behaviour when no approver resolves from the rule set.

**Signed webhook callbacks:**
AWE signs its callbacks so the caller (Registry, PBMS) can verify the callback genuinely originated from AWE. The retry system (configurable `max_attempts`, `backoff_seconds`) handles transient caller unavailability.

**`forbid_self_approval` and `forbid_repeat_approvers`:**
Policy flags prevent the person who submitted a request from also approving it, and prevent the same approver from acting at multiple stages. These are set at policy creation time.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-security]]
- [[entity-awe]]
- [[entity-commons]]
- [[concept-consent-data-sharing]]
