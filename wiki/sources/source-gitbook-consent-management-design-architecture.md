---
title: 'Consent Management Design: Architecture'
type: source
slug: source-gitbook-consent-management-design-architecture
sources:
  - gitbook/consent-management/design/architecture.md
related:
  - concept-consent-management
  - entity-awe
  - entity-farmer-registry
  - entity-openg2p-deployment
  - entity-partner-management
  - entity-pbms
tags:
  - consent-management
  - architecture
  - pdp-pep
  - api-design
  - approval-workflow
  - partner-management
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 96a4accb070979a6394cb08893e43f4264eddf1841917e9225cc15dfad8ec5d2
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/design/architecture'
---
## Origin

GitBook page at `gitbook/consent-management/design/architecture.md`, part of the Consent Management design documentation.

## Summary

The Consent Manager (CM) acts as a Policy Decision Point (PDP) in a PDP/PEP model where data-holding services like the OpenG2P Registry function as Policy Enforcement Points (PEPs). A single CM instance is deployed per environment and shared across all data-holding modules (farmer registry, social registry, PBMS, etc.), with each partner-module binding scoped by a `controller_id`. CM follows the OpenG2P 4-API audience pattern, shipping a staff API (Keycloak-gated admin/approvals) and a partner API (no Keycloak — trust is the partner-signed consent object verified against keys fetched from Partner Management), with a beneficiary API scaffolded for a later phase. The primary hot-path flow is: registry forwards an embedded partner-signed consent object to CM's `POST /consent/v1/validate`, CM verifies it in 8 steps and returns a decision with `effective_data_scopes`, and the registry releases only the permitted fields. Policy widening (scope/purpose expansion) requires approval via the Approval Workflow Engine (AWE), with CM acting as a proxy for approver interaction.

## Key claims

- CM is a PDP; the OpenG2P Registry (and other data-holding modules) are PEPs. The registry forwards consent objects to CM and acts on CM's decision — it never parses or interprets consent itself.
- One CM is deployed per environment and shared across all modules; the `controller_id` on each partner binding scopes a consent to a specific module, preventing cross-module data release.
- CM does not store partner signing keys; partner identity and keys are owned by Partner Management (PM). CM's `partner-api` fetches verifying keys from PM and caches them.
- CM ships one Helm chart and one Docker image, with the active audience selected by the env var `CONSENT_MANAGER_API_AUDIENCE=staff|partner|beneficiary`.
- The partner-api has no Keycloak authentication; trust is established by the partner-signed consent object (JWS) verified against PM keys, with `jti` replay protection.
- Staff roles `CONSENT_MANAGER_ADMIN` and `CONSENT_MANAGER_APPROVER` gate the staff-api; approvers act in CM's own UI, which proxies AWE task-list and decision calls.
- The validate flow is an 8-step sequence: schema-validate → look up policy binding → fetch verifying key → verify JWS + jti replay guard → audience/subject/purpose checks → compute `effective = consent_scope ∩ policy_scope` → revocation + validity check → persist artefact + receipt + decision log.
- Any failed check returns `decision: deny` with a `reason_code`; the denial is still logged and the registry releases nothing.
- Policy widening (adding scopes/purposes, loosening validity) requires AWE approval. A pending new policy version is created; the prior active version remains in force until approval.
- AWE signals terminal outcomes (approved/rejected) back to CM's staff-api via an HMAC-signed webhook.
- The registry supports two consent ingestion patterns terminating at `/consent/v1/validate`: stored consent (matched from existing active artefact) and embedded consent payload (partner-signed object validated on arrival).

## Terminology introduced

- **Policy Decision Point (PDP)** — the Consent Manager role; holds consent/policy logic and renders permit/deny decisions.
- **Policy Enforcement Point (PEP)** — data-holding services (e.g., the OpenG2P Registry); enforce CM decisions by releasing only permitted fields.
- **effective_data_scopes** — the intersection of the consent object's claimed scope and the policy-bound allowed scope; what the registry is permitted to release.
- **partner-api** — the CM audience serving PEP-to-CM calls; no Keycloak, trust via partner-signed JWS.
- **staff-api** — the CM audience for admin, policy management, and approvals; Keycloak-gated.
- **policy binding** — a record linking a PM partner (`partner_mgmt_id`), a controller/audience, and a versioned data-share policy; stored by CM, not PM.
- **ConsentRequest** — a pending consent record created during the origination (secondary) flow before a subject authenticates and approves.
- **ConsentArtefact** — the canonical consent record issued after approval in the origination flow (status=active).
- **ConsentReceipt** — a CM-signed (`.p12`) JSON-LD receipt issued alongside the artefact.
- **jti replay guard** — a `jti` claim check on the partner-signed consent object to prevent replay attacks.
- **AWE (Approval Workflow Engine)** — shared OpenG2P service used by CM to gate policy-widening changes behind an approver decision.
- **CONSENT_MANAGER_ADMIN / CONSENT_MANAGER_APPROVER** — Keycloak roles gating staff-api operations.
- **CONSENT_MANAGER_API_AUDIENCE** — env var that selects which API audience a CM deployment serves.
- **stored consent** — registry integration pattern where an existing active artefact is matched against the incoming request context.
- **embedded consent payload** — registry integration pattern where the partner includes a signed consent object directly in the data request (DCI/UNDP-style).

## Cross-references

- OpenG2P Registry (the primary PEP)
- Partner Management (PM) — owns partner identity and signing keys; CM fetches verifying keys from PM's key API
- Approval Workflow Engine (AWE) — shared approval service integrated for policy-widening changes
- Consent lifecycle (detailed coverage of the origination/secondary flow)
- Partner Management integration (detailed coverage of the PM ↔ CM key-fetch relationship)
- Approval Workflow integration (detailed coverage of the AWE ↔ CM approval proxy)
- Consent-aware data sharing feature in the Registry product docs
- Keycloak (staff and beneficiary realm authentication)

## Notes for synthesis

- The beneficiary-api is described as scaffolded for a "later phase" — its existence in the codebase may be partial; entity pages should flag this as in-progress rather than shipped.
- The source references an image (`image (4).png`) for the end-to-end information flow diagram that is not reproducible as text; synthesis passes should note this diagram exists but cannot be reconstructed without the asset.
- The 4-API audience pattern (staff/beneficiary/agent/partner) is described as an OpenG2P platform-wide convention; this is worth capturing in a concept page if one does not already exist.
- The `controller_id` mechanism (one CM, many modules) is a significant architectural decision that entity pages for the Registry, PBMS, and other data-holding modules should reference.
- No contradiction detected within this source, but the claim that CM stores no partner keys should be cross-checked against any CM codebase or deployment source pages if they exist.
