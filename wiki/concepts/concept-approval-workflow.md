---
title: Approval Workflow Engine — Cross-Cutting Concept
type: concept
slug: concept-approval-workflow
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/docs/openapi.json
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/awe/src/awe/controllers/__init__.py
  - raw/repos/awe/src/awe/controllers/admin.py
  - raw/repos/agents-registry/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/disability-registry/README.md
  - raw/repos/commons/README.md
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-request-approved.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-stage-started.html
  - >-
    raw/repos/commons/charts/openg2p-commons-base/files/novu/email/approval-task-expired.html
related:
  - entity-awe
  - entity-commons
  - entity-farmer-registry
  - entity-disability-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - concept-openg2p-modules
  - concept-openg2p-security
  - concept-consent-management
tags:
  - approval
  - workflow
  - awe
  - governance
  - audit
  - keycloak
  - notifications
  - policy
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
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
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/src/awe/controllers/admin.py
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-request-approved.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-stage-started.html
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/files/novu/email/approval-task-expired.html
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

The **Approval Workflow Engine (AWE)** is a domain-agnostic, multi-stage human approval service deployed as a companion to any OpenG2P module that needs data changes reviewed before they take effect. It owns policies, tasks, decisions, and webhook delivery — never domain data. Callers submit an artifact with a callback URL; AWE manages the full approval lifecycle and POSTs signed webhook notifications back as state changes occur. AWE is deployed as **one shared instance per environment**, installed by `commons-services`, serving all caller modules; a dedicated instance per module is possible but not the default. See [[entity-awe]] for the full implementation detail.

## Where it appears

**Callers (modules that submit artifacts to AWE):**

| Module | What it submits | AWE's gate |
|---|---|---|
| Farmer Registry ([[entity-farmer-registry]]) | Farmer record changes | Approval before record updates take effect |
| Disability Registry ([[entity-disability-registry]]) | Person record changes | Same |
| Agents Registry ([[entity-agents-registry]]) | Agent transfers, status changes, qualification updates | Approval; callback secret seeded to shared AWE DB at install |
| Crop Sown Registry ([[entity-crop-sown-registry]]) | Cluster registration | Approval before Cluster becomes active |
| PBMS | Benefit changes (inferred from AWE entity page) | Approval of benefit decisions |

**db-seed integration at install time:**

Each registry's `db-seed` Job writes an AWE **callback secret** to the shared AWE database (in `commons-services`). This wires the registry to AWE at install time without manual configuration. Sample AWE policies and demo approvers are seeded only when `loadSampleData: true`.

**Notification coverage (from [[entity-commons]] email templates):**

Commons-base bundles 7 Novu email templates that are provisioned at infrastructure time (not at application deploy time), forming the platform-wide approval notification vocabulary:

- `approval-stage-started` — notifies assignees when a new stage opens
- `approval-stage-escalated` — notifies new approver when SLA breach triggers escalation
- `approval-task-expired` — notifies on SLA expiry
- `approval-task-reassigned` — notifies new assignee
- `approval-request-approved` — notifies requester of final approval
- `approval-request-rejected` — notifies requester of rejection
- `approval-request-cancelled` — notifies on cancellation

**Core AWE mechanics:**

- **Versioned policies** — `policy_key` with multiple `version` rows; one `ACTIVE` at a time. A request is **pinned** to the version active at submission — policy changes do not affect in-flight requests.
- **Stage fan-out** — stages carry a `mode` (ANY / ALL / quorum count), SLA in hours, escalation rules (stored as JSON), skip conditions, and a `parallel_group` for fan-out.
- **Keycloak-native approver resolution** — policy rules reference Keycloak role/group/username directly. AWE resolves them at task-creation time against Keycloak admin API using service account `awe-admin-resolver` (realm-management `view-users`, `query-groups` roles).
- **Delegation** — time-bounded delegation rules allow an approver to delegate to a colleague for a period (e.g., during leave).
- **Signed webhook callbacks** — AWE POSTs to the caller's `callback_url` with exponential backoff and configurable max attempts. Admin UI surfaces delivery history for debugging. The `webhook_delivery` table tracks per-attempt status, HTTP status codes, and error messages.
- **PKCE for browser SPA** — the bundled admin UI uses `awe-staff`, a public Keycloak PKCE client (RFC 7636). The companion `awe-admin-resolver` confidential client handles server-side Keycloak API calls only.

**AWE policy lifecycle:**

```
DRAFT → ACTIVE → (superseded by a newer ACTIVE version)
```

Only an `AWE_ADMIN` can activate a policy. Activating a new version implicitly deactivates the previous one for new submissions; existing in-flight requests remain governed by the pinned older version.

## Variants and decisions

**One shared AWE per environment, or a dedicated one per module**: The default is one shared instance per environment, so each module prefixes its `policy_key` values to avoid collisions. A dedicated instance per module is an option when modules have separate governance owners and need admin isolation. See [[source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture]].

**AWE is optional for read-only ingest flows**: The Agents Registry uses AWE only for the internal record change lifecycle (transfers, status changes). It does not route inbound data from learning platforms through AWE — only operational record changes go through approval.

**Staff and citizen notification separation**: The `approval-request-*` templates inform the requester (could be a citizen or staff user). The `approval-task-*` templates inform the approver. This separation is maintained across both email template naming and the notification dispatch logic.

## Related concepts

- [[entity-awe]] — the AWE service: data model, state machine, full API surface
- [[concept-openg2p-security]] — AWE's immutable `approval_decision` and `audit_action` tables contribute to the platform audit trail
- [[concept-consent-management]] — consent enforcement sits alongside AWE in the registry trust chain; AWE gates record changes, CM gates data sharing
- [[concept-openg2p-modules]] — which modules use AWE
