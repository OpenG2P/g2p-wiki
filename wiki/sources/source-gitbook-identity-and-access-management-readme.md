---
title: Identity & Access Management — README
type: source
slug: source-gitbook-identity-and-access-management-readme
sources:
  - gitbook/identity-and-access-management/README.md
related: []
tags:
  - iam
  - authentication
  - authorization
  - keycloak
  - esignet
  - data-policy
  - staff-portal
  - agent-portal
  - bene-portal
  - partner-systems
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 518843121bcea7bd8017534b72764023af4ea1a3afa61d0e8306af1e730b973f
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management
---
## Origin

GitBook documentation page at `gitbook/identity-and-access-management/README.md`, the top-level overview of the OpenG2P Identity and Access Management system.

## Summary

The OpenG2P IAM system answers four questions for every product: who is calling, how they authenticated, what they may do, and which records they may see. It serves four distinct caller groups — staff users, agency/agent users, beneficiaries, and partner systems — each through a dedicated API (`iam-staff-api`, `iam-agent-api`, `iam-bene-api`, `iam-partner-api`). A shared library (`iam-core`) provides OIDC adapters, token validation, CSRF protection, the data-policy engine, the Keycloak admin client, and ORM models used by all four APIs. All APIs share one PostgreSQL database, with Postgres grants enforcing per-API write boundaries; schema migrations are owned exclusively by `iam-staff-api`. Staff and agent users authenticate via Keycloak (realms `staff` and `agent` respectively); beneficiaries use eSignet backed by an ID registry; partner systems submit signed requests with no login flow at all.

## Key claims

- The four IAM APIs have fixed names: `iam-staff-api`, `iam-agent-api`, `iam-bene-api`, `iam-partner-api`.
- `iam-core` is a shared library used by all four APIs; it carries OIDC adapters (Keycloak and eSignet), token validation, CSRF protection, the data-policy engine, the Keycloak admin client, and ORM models.
- All four APIs share one PostgreSQL database accessed through a connection pooler; Postgres grants enforce that each API writes only its own tables.
- Schema migrations belong exclusively to `iam-staff-api`; the other three APIs have no CREATE, ALTER, or DROP rights and must start only after `iam-staff-api` has migrated.
- Keycloak hosts two realms: `staff` (for staff users) and `agent` (for agency/agent users). Beneficiaries are not Keycloak users; their tokens come from eSignet, and the bene API stores only a pairwise subject and a login/logout log.
- Partner systems do not authenticate; every request is signed, and the partner API verifies the signature against the partner's public key fetched from Partner-Management.
- Staff, agency, and beneficiary users all follow the same eleven-step OIDC authorization-code flow, differing only in which API and identity provider are used. The Agent App uses OIDC PKCE directly against Keycloak instead.
- Data policies use three prefixes: `DP_` for staff (created by staff, applied to staff client roles in realm `staff`), `AGC_` for agencies (the outer mandatory boundary, created by staff), and `AGT_{AGENCY_MNEMONIC}_` for agents (optional narrowing, created by agency administrators).
- Agent enforcement computes `AGC_ AND AGT_`; with no `AGC_` role the agent sees nothing (deny-by-default). With no `AGT_` role the agency policy applies as-is; an `AGT_` role can never widen access beyond the `AGC_` boundary.
- Each agency is a Keycloak group in realm `agent`, named by its `agency_id`; every agent or agency administrator belongs to exactly one agency group.
- Access tokens carry an `agency` claim; product services read the claim from the token and never accept an agency value from the request body.
- Only staff (via `iam-staff-api`) and partner systems (via `iam-partner-api`) can create agencies; agency administrators create agents through `iam-agent-api`.
- Partners are onboarded in Partner-Management; a partner can manage only the agencies and agents it created.
- Product APIs follow a four-layer pattern: client → login layer (IAM API + IdP) → enforcement middleware → product API. Staff and agent APIs inject enforcement from IAM; bene APIs use the beneficiary ID in the token; partner APIs verify request signatures.

## Terminology introduced

- **`iam-staff-api`** — the IAM API serving staff users; also owns all schema migrations.
- **`iam-agent-api`** — the IAM API serving agency administrators and agents.
- **`iam-bene-api`** — the IAM API serving beneficiaries via eSignet.
- **`iam-partner-api`** — the IAM integration surface for partner systems (no sign-in; signed requests).
- **`iam-core`** — shared library used by all four IAM APIs; contains OIDC adapters, token validation, data-policy engine, Keycloak admin client, ORM models.
- **Staff Portal, Agent Portal, Bene Portal, Agent App** — the five named client types (four portals/apps) corresponding to the four caller groups.
- **`DP_`** — Keycloak role prefix for staff data policies; combined with OR for ALLOW, AND-negated for DISALLOW.
- **`AGC_`** — Keycloak role prefix for agency-level data policies; the mandatory outer boundary for agent access.
- **`AGT_{AGENCY_MNEMONIC}_`** — Keycloak role prefix for agent-level data policies; can only narrow, never widen, the enclosing `AGC_` policy.
- **auth-transaction object** — an in-memory object keyed by `STATE`, created by the IAM API at the start of the OIDC flow and used to validate the callback.
- **data policy** — a named rule (ALLOW or DISALLOW) that limits which records a role may see; enforced by middleware in `iam-core`.
- **eSignet** — the identity provider for beneficiaries, backed by a Foundational ID Registry, Farmer Registry, or Disability Registry.

## Cross-references

- Keycloak (identity provider for staff and agent realms)
- eSignet (identity provider for beneficiaries)
- Partner-Management (onboarding and public-key store for partner systems)
- Staff Portal, Agent Portal, Bene Portal, Agent App (clients)
- Farmer Registry, Disability Registry, Foundational ID Registry (backing ID providers for eSignet)
- Product APIs: `farmer-registry-staff-api`, `disability-registry-agent-api`, `pbms-bene-api`, `bridge-partner-api` (named as examples of the four-layer product API pattern)

## Notes for synthesis

- This README is an overview; child pages (`architecture.md`, `authentication-flow/`, `data-policies/`, `product-apis/`) carry the detailed treatment of each subsection and should each be synthesised as separate source pages.
- The `iam-core` shared library is architecturally significant — it is the enforcement point for all data policies and the ORM layer shared across all four APIs. It warrants its own entity page.
- The migration-ownership rule (only `iam-staff-api` runs migrations; others must wait) is an important operational constraint that synthesis passes for deployment/startup documentation should capture.
- The partner access model (signed requests, no token, no realm) is structurally different from the three user audiences and should be treated distinctly in any IAM entity page — the doc is careful to say "partner API is an integration surface, not an audience."
- The `AGC_ AND AGT_` intersection model is a non-obvious security invariant (deny-by-default for agents with no agency policy). This should be explicitly surfaced in a concept or entity page, as it is easy to misread as a union.
