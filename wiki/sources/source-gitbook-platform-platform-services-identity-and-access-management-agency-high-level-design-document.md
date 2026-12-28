---
title: Agency High-Level Design Document (Agent API Design)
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
  - keycloak
  - data-policy
  - android
  - offline
  - device-management
  - disbursement
  - registry
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 1e325a3f2241c91134569009f7a1fa818ee7a2f7e90417c05fceff28ef9437bf
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/identity-and-access-management/agency-high-level-design-document
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/agency-high-level-design-document.md` — a high-level design document titled "Agent API Design" covering the Agency Solution for OpenG2P's IAM platform.

## Summary

This document defines the **Agency Solution** for OpenG2P, which enables a government department to onboard and govern external field-partner organisations (agencies — NGOs, banks' business correspondents, cooperatives, local-government outreach teams), have each agency manage its own agents, and let those agents perform registry (enumeration) and disbursement work online or offline from an Android tablet. The design introduces four new API services (`iam-agency-api`, `iam-partner-api`, `registry-agency-api`, `bridge-agency-api`) alongside the existing `iam-staff-portal-api` and `iam-core` library, with Keycloak hosting a dedicated `agent` realm separate from the existing `staff` realm. Data policies apply at two levels — mandatory agency-level (`AGC_` roles) and optional agent-level (`AGT_` roles) — with effective access being their intersection computed at read time, defaulting to deny. The Android tablet app is offline-first with a local encrypted database, hardware-backed key attestation for device trust tiers, and an evidence-capture flow at disbursement. This version covers design intent and requirements only; it is not an implementation record.

## Key claims

- Three IAM audiences exist: `STAFF` (Keycloak `staff` realm, `iam-staff-portal-api`), `AGENCY` (Keycloak `agent` realm, `iam-agency-api`), and `BENEFICIARY` (eSignet, `iam-bene-portal-api`). `iam-partner-api` is an integration surface, not an audience.
- Agencies are created only by department staff (via `iam-staff-portal-api`) or partner systems (via `iam-partner-api`). The `iam-agency-api` cannot create agencies.
- Each agent belongs to exactly one agency; this is enforced in Keycloak via one group per agency and the `agency` claim in the access token.
- Agents can perform all registry operations staff can, **except** Verification and Approval. AWE (workflow engine) functionality is structurally absent from agency APIs.
- `AGC_` policy definitions are created exclusively by staff. `AGT_` policy definitions are created by agency administrators, scoped to their own agency and named `AGT_{AGENCY_MNEMONIC}_...`.
- Effective agent access = AGC\_ policy ∩ AGT\_ policy, computed at read time; deny by default if no AGC\_ role is present.
- **Migrations are the sole responsibility of `iam-staff-portal-api`.** The agency, bene, and partner APIs run no migrations; they carry no CREATE/ALTER/DROP grants.
- Each API has a database user with write grants only on explicitly listed tables; shared-write tables (agencies, agents, policy assignments) are governed by rules in `iam-core` to prevent drift.
- Device identity and agent identity are separate. Every API call must prove both via a Device JWT and an OIDC access token; the server validates that both belong to the same agency.
- Devices belong to the agency, not to an individual agent. Any agent of the agency may sign in on any of its devices; one agent uses one device at a time.
- Devices are assigned a trust tier (high/low) at enrolment from Android Keystore attestation. Low-trust devices are limited to enumeration only and cannot perform disbursement.
- The offline window (how long an agent can work without reconnecting) is a platform-level configuration, not per-agency.
- When an agency is disabled: fresh logins and fresh ingestion are blocked; work already in flight progresses; work left unsynced on tablets is treated as lost.
- Partner systems authenticate via signed requests; the Partner API checks existence and active status against Partner-Management and verifies the signature against the partner's stored public key.
- Agent allocation (assigning work items to individual agents) is owned by each product's agency API (`registry-agency-api` for enumeration areas, `bridge-agency-api` for disbursement tasks), not by Bridge or IAM.
- The Agency Web UI merges data from `iam-agency-api`, `registry-agency-api`, and `bridge-agency-api` at the UI layer; no aggregation service is planned.
- The `applications` and `login_providers` tables gain a `user_type` column (`STAFF`, `AGENCY`, `BENEFICIARY`); migrations create new tables only with no ALTER TABLE for now.

## Terminology introduced

- **Agency** — an external organisation authorised by the department to work in a defined geography/scope.
- **Agent** — a person belonging to exactly one agency who performs field work.
- **Agency administrator** — the primary user of an agency; manages other agents of that agency.
- **Partner system** — an external system onboarded in Partner-Management that creates agencies and agents via `iam-partner-api`; not an IAM audience.
- **AGC\_ policy** — an agency-level data policy (prefix `AGC_`), mandatory for every agency, created only by staff.
- **AGT\_ policy** — an agent-level data policy (prefix `AGT_`), optional, created by the agency administrator, scoped to their agency and named `AGT_{AGENCY_MNEMONIC}_...`.
- **Audience** — a class of IAM users with its own identity provider and API: `STAFF`, `AGENCY`, `BENEFICIARY`.
- **Evidence** — artefacts captured at disbursement to prove delivery (photograph, GPS coordinates, biometric, beneficiary confirmation, timestamp).
- **Device JWT** — a server-issued JWT at device enrolment carrying `device_id`, `agency_id`, public-key thumbprint, trust tier; signed by the server, validated on the device with a pinned server key.
- **Trust tier** — device classification (high/low) derived from Android Keystore attestation at enrolment; determines whether disbursement is permitted.
- **Workspace key** — a per-device encryption key that encrypts the local database and evidence files; wrapped by a PIN-derived key.
- **`iam-agency-api`** — new API serving agent and agency-administrator operations; currently a placeholder called `iam-agent-portal-api`.
- **`iam-partner-api`** — new integration API allowing partner systems to create and manage agencies and agents via signed requests.
- **`registry-agency-api`** — new agency-facing registry API for enumeration work.
- **`bridge-agency-api`** — new agency-facing G2P Bridge API for disbursement tasks and evidence capture.

## Cross-references

- `iam-staff-portal-api` — existing staff IAM API that gains agency-management endpoints and owns all database migrations.
- `iam-core` — existing shared library for OIDC adapters, token validation, data policy engine, and Keycloak admin client; extended to support multi-realm and service-account administration.
- `iam-bene-portal-api` — beneficiary-audience IAM API backed by eSignet; IAM keeps no beneficiary list.
- G2P Bridge — allocates disbursement work items to agencies by geography; hands items to `bridge-agency-api` for agent-level allocation.
- Partner-Management — the system where partner systems are onboarded; `iam-partner-api` checks partner existence and fetches the public key from it.
- Keycloak — identity provider for `STAFF` and `AGENCY` audiences; realms `staff` and `agent`.
- eSignet — identity provider for the `BENEFICIARY` audience.
- Data Policies: Agent Portal Users — referenced document that specifies the data policy model, within-agency rule, enforcement, policy changes, and reuse.
- PgBouncer — connection pooler in front of the single IAM PostgreSQL database.
- Android Keystore — used for hardware-backed key generation and attestation on agent devices.

## Notes for synthesis

- This is explicitly a **design document only** (requirements and direction, not implementation). Claims about new components (`iam-agency-api`, `iam-partner-api`, `registry-agency-api`, `bridge-agency-api`) describe intended architecture, not shipped code.
- Several open items remain unresolved: biometric match location (on-device vs. server), exact offline window default value, multiple administrators per agency and administrator-leaves recovery, low-trust device passphrase option (item 29), and reallocation when an agent is suspended.
- The document notes "no live installation needs migrating" — signals this is pre-GA design.
- The decision table (section 13) is partially truncated in the source (item 20 onwards cut off); the wiki synthesis pass should flag this as incomplete.
- The relationship between `iam-agency-api` and the current placeholder `iam-agent-portal-api` (which only does login today) needs to be tracked — the design intends to replace/expand it.
- Play Integrity API is explicitly **not** used for device trust; trust derives solely from Android Keystore attestation. This is a noteworthy design choice.
- The claim that `login_providers` is a configuration table seeded by migration scripts (not written by any API) distinguishes it from other shared tables and should be captured in any entity page for IAM.
