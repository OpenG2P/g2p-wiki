---
title: Approval Workflow Engine — Concept
type: concept
slug: concept-approval-workflow
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/awe/src/awe/controllers/admin.py
  - raw/repos/awe/src/awe/controllers/_helpers.py
  - raw/repos/commons/README.md
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-request-approved.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-stage-started.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-task-expired.html
  - raw/repos/agents-registry/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/crop-sown-registry/README.md
related:
  - entity-awe
  - entity-commons
  - concept-openg2p-modules
  - concept-openg2p-platform
  - comparison-registry-variants
tags:
  - approval
  - workflow
  - awe
  - governance
  - change-request
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/admin.py
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/_helpers.py
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-request-approved.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-stage-started.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-task-expired.html
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

The Approval Workflow Engine (AWE) is OpenG2P's shared, configurable multi-stage approval service. Any module that needs human review of an action submits an artifact to AWE with a policy key; AWE resolves the stages defined in a versioned policy, fans out approval tasks to configured approvers (Keycloak users, roles, or groups), enforces SLAs with escalation, handles reassignment and time-bounded delegation, and delivers signed webhook callbacks to the caller as state changes occur. AWE owns no domain knowledge — it manages policies, tasks, decisions, and events — which lets it serve Registry, PBMS, and any other module that can describe its approval rules as a versioned policy.

## Where it appears

**Service implementation:**
- [[entity-awe]] — six REST controller groups (`health`, `policies`, `requests`, `tasks`, `delegation`, `admin`); eight core database tables (`approval_policy`, `approval_stage`, `approver_rule`, `approval_request`, `approval_task`, `approval_decision`, `approval_event`, `webhook_delivery` + `audit_action`). Keycloak-native approver resolution. Full API: [`raw/repos/awe/docs/openapi.json`](https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json).

**Calling modules:**
- [[entity-farmer-registry]] — AWE integrated for change-request and intake-form approval. AWE callback secret written by db-seed to the shared AWE database at install time.
- [[entity-agents-registry]] — every agent record change (transfer, status, qualification, assignment update) is submitted as a change request routed through AWE. Demo approvers (`alex.carter`, `nina.patel`) seeded with `loadSampleData: true`. Version history of every change is maintained by AWE's change-request log rather than by versioned rows in the registry database.
- [[entity-crop-sown-registry]] — Cluster record approval lifecycle (Draft → Pending approval → Approved) is AWE-driven. Sample policies loaded with `loadSampleData`.
- [[entity-disability-registry]] — AWE integration expected via platform inheritance.

**Notification templates (provisioned by [[entity-commons]]):**
- 7 staff-facing email templates: `approval-stage-started`, `approval-stage-escalated`, `approval-task-expired`, `approval-task-reassigned`, `approval-request-approved`, `approval-request-rejected`, `approval-request-cancelled`
- 5 citizen-facing templates: `change-request-created`, `change-request-approved`, `change-request-rejected`, `intake-form-submission-created`, `intake-form-submission-approved`

All templates deep-link back to the staff portal via `{{payload.staff_portal_base_url}}/en{{payload.task_path}}`.

## Variants and decisions

**Shared vs. per-module instance**: The current deployment model is one AWE instance per environment, deployed by `commons-services`. Caller modules prefix their `policy_key` values (`registry.*`, `pbms.*`) to avoid collisions. A per-module AWE instance is structurally possible but non-default; it suits separate governance owners. Note: the AWE repository README still documents one deployment per module, which is out of date — the shared `commons-services` deployment is the current standard.

**Policy version pinning**: An in-flight request is pinned to the policy version active at submission time. Policy changes don't affect already-submitted requests — a correctness guarantee critical for batch processing where approval rules may change mid-batch.

**Keycloak-native approver resolution**: Policy authors reference Keycloak role/group names, not internal IDs. AWE resolves them against Keycloak at task-creation time via a service account (`awe-admin-resolver`) with `view-users`, `view-clients`, and `query-groups` realm-management roles. If Keycloak group membership changes, task routing updates automatically.

**Signed webhook callbacks**: AWE pushes state changes to the caller service via signed HTTP POST with exponential backoff and a configurable maximum attempt count. Callers register a `callback_url` at submission time; there is no polling model. The admin UI surfaces the full delivery history when debugging integration failures.

**Notification via Novu**: Email notifications are delivered through Novu (the OpenG2P-managed notification platform, in `commons-services`). Novu is a soft import — AWE works without it, but staff and citizens won't receive email notifications.

**SLA escalation**: Each approval stage carries an SLA in hours. When the SLA is breached and no decision has been recorded, the configured `on_breach` action fires: `notify | escalate | auto-approve | auto-reject`. Escalation assigns a new approver.

## Related concepts

- [[entity-awe]]
- [[concept-openg2p-modules]]
- [[concept-consent-management]]
- [[concept-openg2p-security]]
