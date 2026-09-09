---
title: Approval Workflow Pattern (AWE)
type: concept
slug: concept-approval-workflow
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/src/awe/controllers/__init__.py
  - raw/repos/awe/src/awe/controllers/admin.py
  - raw/repos/awe/src/awe/controllers/delegation.py
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/awe_controller.py
related:
  - concept-consent-enforcement
  - concept-iam-rbac
  - concept-registry-pattern
  - concept-openg2p-security
  - entity-awe
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-consent-manager
  - source-gitbook-consent-management-design-approval-workflow-integration
tags:
  - approval
  - workflow
  - awe
  - human-in-the-loop
  - webhook
  - keycloak
  - policy
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/src/awe/controllers/admin.py
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/src/awe/controllers/delegation.py
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/awe_controller.py
---
## Definition

The Approval Workflow Engine ([[entity-awe]]) is a generic, configurable multi-stage human-approval service that any OpenG2P module can use to gate changes behind a defined approver chain. Caller services submit an artifact reference alongside a `policy_key`; AWE resolves the applicable approval stages, fans out tasks to the configured approvers (resolved from Keycloak users, roles, or groups), and notifies the caller asynchronously via an HMAC-signed webhook callback when the request reaches a terminal state. AWE holds no domain knowledge — it knows only that "artifact X needs approval under policy Y" and delegates all domain meaning to the caller.

## Where it appears

- [[entity-awe]] — the engine itself; owns `ApprovalPolicy`, `ApprovalStage`, `ApproverRule`, `ApprovalRequest`, `ApprovalTask`, `ApprovalDecision`, `UserDelegation`, `WebhookDelivery`, and `AuditAction`
- [[entity-farmer-registry]] — change-request approvals for farmer record modifications; uses shared AWE via commons-services; HMAC webhook secret seeded at install time via dedicated Helm hook
- [[entity-national-social-registry]] — same pattern; db-seed seeds the AWE callback secret and callback URL into the shared AWE DB
- [[entity-consent-manager]] — uses AWE to gate data-share policy widening; a widened `DataSharePolicy` version is held inactive until AWE returns a terminal decision; CM proxies approver actions to AWE via `awe_controller.py` using the approver's own JWT
- [[source-gitbook-consent-management-design-approval-workflow-integration]] — design documentation for CM's AWE integration pattern

## Variants and decisions

**One AWE deployment per module vs shared**: The original AWE README prescribes one deployment per module to prevent policy namespace collisions and keep audit trails scoped to a single module's trust boundary. The Farmer Registry and NSR charts diverged from this — both use a shared AWE instance provisioned by commons-services to reduce resource cost. The Consent Manager retains its own AWE instance (its policy-change governance is a separate trust domain). Operators must choose: the shared pattern is more economical; the per-module pattern offers stronger isolation.

**Versioned policies with snapshot**: `ApprovalPolicy` carries a `policy_key` + `version` pair. `ApprovalRequest` snapshots the policy version at creation time so that policy evolution does not retroactively affect in-flight approvals. This is the correct pattern for audit integrity but means policy fixes do not automatically apply to pending requests.

**Quorum logic per stage**: `ApprovalStage.mode` is `any`, `all`, or threshold — allowing a single approver, unanimous agreement, or a quorum count. Combined with `skip_if` (skip the stage based on a condition expression) and `on_empty` (behaviour when no approvers resolve from Keycloak), this gives operators flexible per-stage control without hard-coded rules.

**HMAC webhook, not polling**: AWE pushes signed webhook events to the caller's `callback_url` on each state transition. Exhausted deliveries (max attempts reached) surface in the admin `/deliveries` endpoint for manual retry. This means caller services must expose a webhook endpoint; polling is not offered as an alternative.

**PKCE for the admin SPA**: The `awe-admin-portal` SPA uses `publicClient: true` in Keycloak because a browser cannot securely hold a client secret. PKCE (RFC 7636) replaces the secret cryptographically. The `awe-admin-resolver` service account holds read-only Keycloak realm-management roles to enumerate users/roles/groups for policy authoring.

**HMAC secret lifecycle fix**: Both Farmer Registry and NSR charts previously minted the AWE callback HMAC secret via a `postgres-init.databases` entry — this caused Helm 4 duplicate Job names and postgres-init overwriting registry DB passwords on idempotent re-runs. The fix moves the secret into a dedicated pre-install/pre-upgrade Kubernetes Secret hook with `resource-policy: keep`.

## Related concepts

- [[concept-consent-enforcement]]
- [[concept-iam-rbac]]
- [[concept-registry-pattern]]
- [[concept-openg2p-security]]
