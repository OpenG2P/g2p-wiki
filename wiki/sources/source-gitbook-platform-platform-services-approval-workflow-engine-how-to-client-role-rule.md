---
title: 'AWE How-To: Use a Keycloak Client Role in a Rule'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-client-role-rule
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/client-role-rule.md
related:
  - concept-approval-workflow
tags:
  - approval-workflow-engine
  - keycloak
  - roles
  - how-to
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: dcf91a9a137f890ce769c3eea6bdb2daa3f9ef54bc76adc0696c074dc395232f
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/client-role-rule
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/client-role-rule.md` — a how-to guide within the Approval Workflow Engine (AWE) section of the OpenG2P platform documentation.

## Summary

This short procedural guide explains how to configure a Keycloak client role as a rule condition inside an AWE policy version. The operator opens a draft policy in the editor, adds a rule of type `role`, and supplies both the role name (as defined on the Keycloak client) and the `clientId`. Leaving the Client field blank targets a realm role instead of a client role. The guide also notes a prerequisite: the AWE service account must hold `view-clients` and `view-users` realm-management roles in Keycloak for the role-membership lookup to succeed.

## Key claims

- Rule type `role` is the mechanism for binding an AWE approval rule to a Keycloak role.
- Client roles require both a **Role name** (e.g. `PROGRAM_MANAGER`) and a **Client** field set to the Keycloak `clientId` (e.g. `registry-staff-portal`).
- Leaving the Client field blank causes AWE to treat the role as a realm-level role rather than a client role.
- AWE resolves role membership at evaluation time by querying Keycloak: it looks up the client by `clientId`, then queries that client's role members.
- The AWE service account must have the `view-clients` and `view-users` realm-management roles in Keycloak; without them, client-role lookup will fail.
- Service-account role requirements are documented in the deployment guide under "Client-secret sync and service-account roles".

## Terminology introduced

- **AWE (Approval Workflow Engine)** — OpenG2P platform service that enforces policy-based approval rules.
- **Policy version (draft)** — an editable, not-yet-activated version of an AWE policy.
- **Rule type `role`** — an AWE rule condition that gates approval on Keycloak role membership.
- **`clientId`** — Keycloak's identifier for a confidential or public client; used here to scope a role lookup to a specific client rather than the realm.
- **Realm role vs client role** — Keycloak distinction; AWE supports both, differentiated by whether the Client field is populated.

## Cross-references

- Approval Workflow Engine (AWE) deployment guide — specifically the "Client-secret sync and service-account roles" section.
- Keycloak realm-management roles (`view-clients`, `view-users`).
- `registry-staff-portal` Keycloak client (cited as an example `clientId`).

## Notes for synthesis

- The guide is procedural and lean; it does not describe how AWE internally calls Keycloak (API used, caching behaviour, failure handling).
- The service-account prerequisite is cross-referenced to the deployment page but not repeated here — synthesis of an AWE entity page should ensure both pages are linked so neither stands alone.
- No version numbers are cited; it is unclear whether client-role support was added in a specific AWE release.
