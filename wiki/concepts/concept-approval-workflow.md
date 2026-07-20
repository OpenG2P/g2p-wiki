---
title: Approval Workflow (AWE Pattern)
type: concept
slug: concept-approval-workflow
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/src/awe/controllers/__init__.py
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/awe_controller.py
related:
  - entity-awe
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-consent-manager
  - concept-openg2p-modules
  - concept-openg2p-deployment
tags:
  - approval
  - workflow
  - awe
  - webhook
  - policy
  - keycloak
  - rbac
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/awe_controller.py
---
## Definition

The Approval Workflow Engine (AWE) is OpenG2P's generic multi-stage human-approval system. Any module that needs humans to review and approve changes before they take effect submits an artifact reference plus a policy key to AWE; AWE fans out tasks to the configured approvers (resolved from Keycloak users, roles, or groups), tracks decisions, enforces SLAs with configurable breach/escalation behaviour, and notifies the caller asynchronously via HMAC-signed webhook callbacks when the request reaches a terminal state. The pattern is deliberately generic — AWE has no knowledge of what the artifact is; callers own the artifact semantics and provide only a reference. AWE is deployed once per environment (in the `openg2p-commons` layer) rather than once per module, making it a shared resource with a single policy namespace per environment.

## Where it appears

- **[[entity-awe]]** — the service itself; provides the full policy-authoring, task-management, approver-inbox, and webhook-delivery surface.
- **[[entity-farmer-registry]]** — submits change-request artifacts to AWE when record edits require approval. An HMAC secret is seeded into the AWE database at install time to authenticate webhook callbacks from AWE back to the registry staff-portal-api.
- **[[entity-national-social-registry]]** — same pattern as Farmer Registry; the AWE DB seeding step is part of the NSR db-seed hook job.
- **[[entity-consent-manager]]** — submits pending data-share policy versions to AWE when a partner admin proposes a scope expansion. AWE routes the policy change through human reviewers; on approval, AWE posts the decision to the CM's HMAC-only webhook endpoint (`POST /consent/v1/awe/webhooks/decision`). The prior active policy version remains in force throughout the review. See [[source-gitbook-consent-management-design-approval-workflow-integration]].

## Variants and decisions

**One deployment per environment, not per module**: The README is explicit that AWE was initially bundled per-module but was externalised to commons to reduce resource cost. This means all registry instances and the consent manager in an environment share one AWE instance and one policy namespace. Policy keys must be namespaced by the caller to avoid collision.

**Webhook-push, not polling**: Callers provide a `callback_url` at request submission; AWE pushes signed events to that URL on every state transition. This decouples AWE from caller latency. Each event is stored durably and retried independently with configurable backoff. Operators can view and manually retry exhausted deliveries via the admin surface. See [[entity-awe]] Rationale.

**Keycloak-based approver resolution**: AWE resolves `role:` and `group:` approver rules by enumerating Keycloak members at task-creation time via a dedicated `awe-admin-resolver` service account. This means approver membership is always current (not cached at policy-creation time), but it creates a runtime dependency on Keycloak at task-creation time.

**Versioned policies, snapshot-at-creation**: Each `ApprovalPolicy` carries a version; in-flight requests snapshot the policy version used at creation time. Policy evolution does not retroactively change in-flight approvals. This is important for auditability — the approval criteria are immutable once a request is submitted.

**HMAC secret lifecycle problem (and fix)**: The AWE callback HMAC secret historically caused two bugs when managed via `postgres-init`: duplicate Job names under Helm 4 server-side apply, and postgres-init overwriting the registry DB user's password with the HMAC value. Both Farmer Registry and NSR moved HMAC secret generation to a dedicated pre-install hook Secret with `resource-policy: keep`. See [[entity-farmer-registry]] and [[entity-national-social-registry]] Rationale.

**Stage-level configurability**: Each approval stage carries `skip_if`, `on_empty`, `on_breach`, `escalation_rules_json`, `sla_hours`, and `parallel_group` knobs. This avoids hard-coding a fixed escalation model; policy authors configure edge-case behaviour per stage rather than accepting platform defaults.

## Related concepts

- [[concept-consent-enforcement]]
- [[concept-openg2p-modules]]
- [[entity-awe]]
