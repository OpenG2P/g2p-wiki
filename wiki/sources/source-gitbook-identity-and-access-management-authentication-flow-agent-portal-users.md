---
title: 'IAM Authentication Flow: Agent Portal Users'
type: source
slug: >-
  source-gitbook-identity-and-access-management-authentication-flow-agent-portal-users
sources:
  - >-
    gitbook/identity-and-access-management/authentication-flow/agent-portal-users.md
related: []
tags:
  - iam
  - authentication
  - agent-portal
  - keycloak
  - roles
  - access-control
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6bc1fbb71bf0d14b4615d30c675ad0a9bac262931d6083ccad9467c8b56cf96d
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management/authentication-flow/agent-portal-users
---
## Origin

GitBook page at `identity-and-access-management/authentication-flow/agent-portal-users.md` in the OpenG2P documentation repository.

## Summary

This page documents the authentication and application-tile rendering flow for Agent Users in the Agent App. When an Agent User signs in, the landing page renders one tile per entry in the IAM `applications` table whose `user-type` is `agent`. Each application maps to a Keycloak client of the same name in the `agent` realm. A tile is active only if the Agent User holds at least one role on that client; otherwise it is greyed out and cannot be opened. What the user can do inside an active application is governed by their assigned role and by the data policies for agent portal users.

## Key claims

- The Agent App landing page is driven by the IAM `applications` table, filtered to rows where `user-type = agent`.
- Each application entry has an `application-type` field whose allowed values are `SPA-Registry`, `IB-Registry`, `Domain-Registry`, `PBMS`, and `Bridge`.
- Each application's mnemonic in IAM is also its Keycloak client ID in the `agent` realm (same naming convention as in the `staff` realm).
- A tile is active if and only if the Agent User holds at least one role on the corresponding Keycloak client in the `agent` realm; otherwise it is greyed out (visible but non-functional).
- Authorization inside an application is governed by the user's role on that client plus data policies defined separately for agent portal users.

## Terminology introduced

- **Agent User** — a user type that authenticates via the Agent App (distinct from staff users).
- **Agent App** — the mobile/web application used by Agent Users; its landing page renders application tiles.
- **`user-type`** — a field on the IAM `applications` table that determines which user class sees a given application (`agent` for Agent Users).
- **`application-type`** — a field on the IAM `applications` table classifying the application; known values: `SPA-Registry`, `IB-Registry`, `Domain-Registry`, `PBMS`, `Bridge`.
- **`agent` realm** — the Keycloak realm used for Agent Users (parallel to the `staff` realm for staff users).
- **Data policies** — a separate access-control layer (beyond roles) that governs what an Agent User can read or write inside an application.

## Cross-references

- IAM applications table (OpenG2P IAM service)
- Keycloak (external IdP, `agent` realm)
- Data policies for agent portal users (separate GitBook page)
- Agent Mobile application (UI surfaces: Landing Page, Roles & Privileges, Registry Actions, Bridge Actions)
- PBMS
- Bridge

## Notes for synthesis

- The page references a sibling GitBook page for data policies (`../data-policies/agent-portal-users.md`) — that page carries the authorization detail not covered here; synthesis of an IAM entity page should pull both.
- The page is primarily a diagram-and-table reference; the textual content is sparse but unambiguous. All five `application-type` values are enumerated inline — treat this list as authoritative unless a newer source contradicts it.
- No conflict with other known sources detected. Confidence is high because the claims are direct and narrow in scope.
