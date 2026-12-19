---
title: Agency High-Level Design Document
type: source
slug: >-
  source-gitbook-platform-platform-services-identity-and-access-management-agency-high-level-design-document
sources:
  - >-
    gitbook/platform/platform-services/identity-and-access-management/agency-high-level-design-document.md
related: []
tags:
  - iam
  - agency
  - agent
  - identity
  - access-management
  - keycloak
  - offline
  - android
  - data-policy
  - disbursement
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 292688ea074d7612b9c556722fa1b56084ad080982c8b00ea72ee1de4aa7522c
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/identity-and-access-management/agency-high-level-design-document
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/agency-high-level-design-document.md`, part of the OpenG2P platform services documentation for Identity and Access Management.

## Summary

This document defines the Agency Solution for OpenG2P: an architecture that lets a government department onboard and govern external field-partner organisations (agencies — NGOs, business correspondents, cooperatives, local-government teams), have each agency manage its own agents, and let agents perform registry enumeration and benefit disbursement from an Android tablet with full offline support. The design introduces several new API components (`iam-agency-api`, `iam-partner-api`, `registry-agency-api`, `bridge-agency-api`) layered on top of the existing `iam-staff-portal-api` and `iam-core` library, all backed by a single IAM PostgreSQL database. Identity is handled by two Keycloak realms (`staff` and `agent`) plus eSignet for beneficiaries. Data policies operate at two levels — mandatory agency-level (`AGC_`) and optional agent-level (`AGT_`) — with the agent's effective scope being the intersection of the two. The Android app is offline-first with a local encrypted database, hardware-backed key attestation for device trust tiers, and a detailed device PIN lifecycle managed by the agency administrator.

## Key claims

- Three IAM audiences exist: `STAFF` (Keycloak realm `staff`, served by `iam-staff-portal-api`), `AGENCY` (Keycloak realm `agent`, served by `iam-agency-api`), and `BENEFICIARY` (eSignet, served by `iam-bene-portal-api`). `iam-partner-api` is an integration surface, not an audience.
- Only staff (via `iam-staff-portal-api`) and partner systems (via `iam-partner-api`) can create agencies; the agency API itself cannot.
- `AGC_` policy definitions are created exclusively by staff. `AGT_` policy definitions are created by agency administrators, scoped to their own agency and named `AGT_{AGENCY_MNEMONIC}_...`.
- An agent's effective data policy is the intersection of the agency's `AGC_` policies and the agent's `AGT_` policies, computed at read time; an agent whose token carries no `AGC_` role sees nothing (deny by default).
- An agent can belong to exactly one agency; one agent uses one device at a time.
- The agency API does not expose Verification, Approval, or any AWE (workflow engine) operations — this restriction is structural, not role-based.
- Agent-initiated intake forms and change requests enter the same staff workflow, with agency and agent recorded as origin.
- **Migrations are the sole responsibility of `iam-staff-portal-api`**; `iam-agency-api`, `iam-bene-portal-api`, and `iam-partner-api` run no migrations and have no CREATE/ALTER/DROP rights.
- Partner API authenticates requests by signature against the partner's public key fetched from Partner-Management; a partner can manage only the agencies and agents it created.
- The Android app uses a hardware Keystore for key generation; Keystore attestation at enrolment determines the device trust tier (high or low), which the server derives and writes — the device never claims a tier.
- Low-trust devices (software keys, no valid attestation) are limited to enumeration only; disbursement is refused at the API level and hidden in the app.
- Device PIN is a device lock (not an agent identity); one PIN per device, shared by all agents of the agency, stored encrypted on the server and viewable only by the agency administrator.
- When an agency is disabled: fresh logins and fresh data ingestion are blocked immediately (Keycloak + API middleware + product APIs); work already submitted continues through the regular workflow; data still queued on tablets is treated as lost.
- Each agency is a Keycloak group in realm `agent`; the access token carries an `agency` claim with the `agency_id` populated via a Group Membership mapper; services read this claim and never accept agency from the request body.
- Agent allocation is owned by domain-specific product APIs (`registry-agency-api` for enumeration areas, `bridge-agency-api` for disbursement tasks), not by Bridge or IAM centrally.
- The Agency Web UI merges data from the Agency API and each product agency API in the UI layer; no aggregation service is planned.
- Applications model gains a `user_type` column (`STAFF`, `AGENCY`, `BENEFICIARY`); migrations create new tables only with no ALTER TABLE for now.

## Terminology introduced

- **Agency** — an external organisation authorised by the department to work in a defined geography/scope
- **Agent** — a person belonging to exactly one agency who performs field work
- **Agency administrator** — primary user of an agency; manages agents and devices within that agency
- **Partner system** — an external system onboarded in Partner-Management that creates agencies/agents via `iam-partner-api`; not an IAM audience
- **AGC_ policy** — agency-level data policy, mandatory, created only by staff
- **AGT_ policy** — agent-level data policy, optional, created by agency administrators for their own agency, named `AGT_{AGENCY_MNEMONIC}_...`
- **Audience** — a class of IAM users with its own identity provider and API (`STAFF`, `AGENCY`, `BENEFICIARY`)
- **Data policy** — a rule restricting which records a user may see or act on (e.g., by geography)
- **Evidence** — artefacts captured at disbursement to prove delivery (photograph, GPS, biometric verification, beneficiary confirmation, timestamp)
- **Trust tier** — high (hardware-backed key, valid attestation) or low (software key, no attestation); assigned by the server at device enrolment
- **Device JWT** — a server-issued token carrying `device_id`, `agency_id`, public key thumbprint, trust tier; signed by the server, validated on device with a pinned server public key; no agent identity
- **Offline window** — a platform-level configurable period during which an agent may work offline after the last token refresh; after expiry the app locks until reconnected
- **Workspace key** — the per-device encryption key that encrypts the local database and evidence files; wrapped by the PIN key derived from the device PIN
- **iam-agency-api** — new API serving agents and agency administrators (login, agent management, AGT_ policy management, device management); cannot create agencies
- **iam-partner-api** — new integration API for partner systems to create agencies and agents via signed requests
- **registry-agency-api** — new agency-facing registry API for enumeration (intake, change requests, reads within policy)
- **bridge-agency-api** — new agency-facing bridge API for disbursement (task assignment, evidence capture, confirmation, sync)
- **iam-core** — existing shared library for OIDC adapters, token validation, data policy engine, and Keycloak admin client

## Cross-references

- `iam-staff-portal-api` — existing staff IAM API; gains agency management endpoints and owns all migrations
- `iam-core` — existing shared library extended with agency middleware, multi-realm support, and applications model changes
- Keycloak — identity provider for `staff` and `agent` realms
- eSignet — identity provider for beneficiaries; IAM does not administer it
- Partner-Management — external system where partner systems are onboarded; `iam-partner-api` checks partner existence and fetches public keys from it
- G2P Bridge — allocates disbursement work to agencies by geography; hands items to `bridge-agency-api`
- Registry (Social Registry / Farmer Registry / Worker Registry) — `registry-agency-api` exposes registry operations to agents
- Agency Web UI — new administrator portal (forked from staff UI pattern)
- Agency App — new Android tablet application for field agents
- PBMS — mentioned as a product that follows the same agency API pattern

## Notes for synthesis

- The document is a design and requirements document, not a spec of an implemented system; confidence should reflect that some components (`iam-agency-api`, `iam-partner-api`, `registry-agency-api`, `bridge-agency-api`, Agency App) are described as new/planned.
- Several open questions remain in the decisions table (biometric match location, more than one administrator per agency, reallocation when an agent is suspended, passphrase option for low-trust devices, minimum PIN length adequacy); synthesis passes should flag these.
- The broken link `[Agency/Agents RBAC](/broken/pages/ODbcRLVk3ZohVqAJhyQs)` appears twice, indicating a companion RBAC document that is referenced but unavailable in the ingested sources; this is a gap worth tracking.
- The document conflates `iam-agent-portal-api` (the existing placeholder) with the new `iam-agency-api`; entity synthesis should map them to a single entity and note the rename.
- The decisions table was truncated in the source; items beyond decision 20 were not ingested. This is a known gap.
- The description of `user_type` and table-rename migrations (decisions 2 and 3) conflicts slightly with the statement "no live installation needs migrating" — worth flagging if other sources describe an existing deployment.
