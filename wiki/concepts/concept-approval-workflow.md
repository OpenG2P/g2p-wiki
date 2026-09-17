---
title: Approval Workflow in OpenG2P (AWE)
type: concept
slug: concept-approval-workflow
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/awe_controller.py
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
related:
  - entity-awe
  - entity-consent-manager
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-keycloak-iam
  - concept-consent-management
  - concept-openg2p-modules
tags:
  - approval
  - workflow
  - human-in-the-loop
  - policy
  - webhook
  - delegation
  - quorum
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/docs/openapi.json
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/awe_controller.py
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
---
## Definition

The Approval Workflow Engine (AWE) is OpenG2P's shared human-in-the-loop approval service. Any platform module that needs a human decision before proceeding — a registry record change, a consent data-share policy widening, a programme enrollment — submits an artifact reference alongside a `policy_key` to AWE. AWE resolves the active policy version, fans out tasks to the configured approvers (resolved from Keycloak users, roles, or groups), enforces per-stage SLAs and escalation rules, and notifies the caller asynchronously via HMAC-signed webhook when a terminal decision is reached. AWE is deliberately generic: it carries no domain logic, only workflow logic. It is deployed once per environment and shared across all modules.

## Where it appears

- [[entity-awe]] — the service itself; ~30 endpoints across six controller groups; per-stage quorum modes, SLAs, skip/empty/breach handlers, delegation, observer tasks, and webhook delivery with retry
- [[entity-consent-manager]] — uses AWE to gate partner data-share policy widening; exposes thin AWE-proxy endpoints so the CM staff UI can surface approver tasks without a separate AWE portal login
- [[entity-farmer-registry]] — HMAC-signed webhook callbacks from AWE to the registry's Staff Portal API; AWE callback secret seeded by a dedicated Helm hook Secret
- [[entity-national-social-registry]] — same AWE callback pattern; AWE is shared from `commons-services`, not bundled with the NSR chart
- [[source-gitbook-platform-platform-services-approval-workflow-engine-readme]] — product overview
- [[source-gitbook-platform-platform-services-approval-workflow-engine-versions]] — versioning and changelog
- [[source-gitbook-consent-management-design-approval-workflow-integration]] — how the Consent Manager integrates AWE for policy-change approval

## Variants and decisions

- **One per module vs. one per environment (design evolution)**: The AWE README states "one AWE deployment per module" for isolation of policy namespaces and audit trails between modules. The Farmer Registry and NSR charts contradict this — they reference AWE installed once per environment by `commons-services`. This reflects an evolved operational position: per-environment deployment reduces resource cost but requires operators to carefully scope policy keys to avoid cross-module conflicts.
- **Versioned policies**: A `policy_key` has a version sequence; the active version at the time a request is submitted is snapshotted into the request. Policy evolution does not retroactively change in-flight approvals.
- **Webhook, not polling**: Callers provide a `callback_url` at submission time. AWE pushes HMAC-signed events (`ApprovalEvent`) per state transition; each event is backed by a durable `WebhookDelivery` record retried with exponential backoff. Exhausted deliveries surface in the AWE admin UI for manual operator retry.
- **PKCE for the approver SPA**: The `awe-admin-portal` uses a public PKCE OAuth2 client (no client secret stored) because a browser cannot securely hold a secret. PKCE replaces the client secret cryptographically (RFC 7636).
- **Stage-level edge-case knobs**: Rather than prescribing a fixed escalation model, AWE exposes per-stage `skip_if`, `on_empty`, `on_breach`, `escalation_rules_json`, and `parallel_group` configuration. This avoids hard-coding domain-specific behaviour into the engine.
- **Delegation**: A time-windowed `UserDelegation` record redirects task assignment from a user to a delegate. Applied at task-creation time — if the resolved approver has an active delegation, the task assignee is rewritten before the task is created, so the original approver never sees a task for the delegated period.

## Related concepts

- [[concept-keycloak-iam]]
- [[concept-consent-management]]
- [[concept-openg2p-modules]]
- [[concept-audit-trail]]
