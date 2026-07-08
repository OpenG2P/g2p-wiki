---
title: 'How-to: Use a Keycloak Client Role in an AWE Rule'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-client-role-rule
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/client-role-rule.md
related:
  - entity-awe
  - entity-openg2p-deployment
tags:
  - approval-workflow-engine
  - keycloak
  - role-based-access
  - how-to
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: dcf91a9a137f890ce769c3eea6bdb2daa3f9ef54bc76adc0696c074dc395232f
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/client-role-rule
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/client-role-rule.md`, part of the OpenG2P platform documentation for the Approval Workflow Engine (AWE).

## Summary

This how-to explains how to configure a Keycloak client role as a rule condition inside an AWE policy version. The operator opens a draft policy, adds a rule of type `role`, and supplies both the role name (as defined on the Keycloak client) and the `clientId`. If the Client field is left blank, AWE treats the role as a realm role instead of a client role. AWE resolves role membership by looking up the client via `clientId` and querying its role members, which requires the AWE service account to hold `view-clients` and `view-users` realm-management roles.

## Key claims

- AWE rule type `role` supports both client roles (clientId supplied) and realm roles (Client field left blank).
- The role name must match exactly as defined on the Keycloak client (e.g. `PROGRAM_MANAGER`).
- The Client field takes a Keycloak `clientId` value (e.g. `registry-staff-portal`).
- AWE resolves client role membership by first looking up the client by `clientId`, then querying that client's role members.
- The AWE service account must have `view-clients` and `view-users` realm-management roles for client role resolution to work.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the OpenG2P platform service that evaluates policy rules.
- **policy version (draft)** — an editable state of a policy before activation in AWE.
- **rule type `role`** — an AWE rule condition that checks Keycloak role membership.
- **clientId** — Keycloak's identifier for a specific client application (e.g. `registry-staff-portal`).

## Cross-references

- Approval Workflow Engine deployment documentation (specifically the "Client-secret sync and service-account roles" section).
- Keycloak realm-management roles (`view-clients`, `view-users`).

## Notes for synthesis

- The cross-reference to `../deployment.md#client-secret-sync-and-service-account-roles` implies a sibling deployment page exists in the AWE how-to section; that page should be ingested as a separate source to capture the service-account setup details.
- No mention of how rule conditions are combined (AND/OR logic) or what other rule types exist beyond `role` — those gaps may be covered in sibling pages.
