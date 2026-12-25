---
title: 'IAM Auth Flow: Bene Portal Users'
type: source
slug: >-
  source-gitbook-identity-and-access-management-authentication-flow-bene-portal-users
sources:
  - >-
    gitbook/identity-and-access-management/authentication-flow/bene-portal-users.md
related: []
tags:
  - iam
  - authentication
  - beneficiary
  - portal
  - esignet
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 35d0dede872a71db9659b2dabe92974de01f57aaacba3b23d82706ff755a9fdf
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management/authentication-flow/bene-portal-users
---
## Origin

GitBook page at `identity-and-access-management/authentication-flow/bene-portal-users.md` in the OpenG2P documentation repository.

## Summary

Beneficiary (Bene) Portal users authenticate exclusively through eSignet; IAM does not assign roles to them and they receive no application-tile landing page. The Bene Portal discovers which registries and other back-end services to connect to by querying the IAM `applications` table filtered to `user-type = bene`, which also supplies the URL for each application. Every API request made on behalf of a Bene user is scoped to the Beneficiary ID extracted from the eSignet-issued token, so a user can only see and act on their own data.

## Key claims

- Bene users are authenticated through eSignet, not through the IAM-native credential flow.
- IAM defines no roles for Bene users; they are not presented with an application-tile UI.
- The Bene Portal uses the IAM `applications` table with the filter `user-type = bene` to discover available registries and application URLs at runtime.
- A Bene user has access to every application whose `user-type` equals `bene`.
- All requests are automatically restricted to the Beneficiary ID present in the user's token — the user cannot access another beneficiary's data.

## Terminology introduced

- **Bene User** — a beneficiary accessing the Beneficiary Portal via web UI; distinct from Staff Users and Agent Users in the IAM model.
- **user-type = bene** — a discriminator value in the IAM `applications` table that marks an application as accessible to beneficiary users.
- **Beneficiary ID** — the subject identifier carried in the eSignet-issued token, used as a row-level security scope on every request.

## Cross-references

- eSignet (external authentication provider used for Bene user login)
- IAM `applications` table (service-discovery mechanism for the Bene Portal)
- Beneficiary Portal (web UI that Bene users interact with)
- Staff Users and Agent Users (other user types with tile-based application access, described in the IAM Authentication Flow README)

## Notes for synthesis

- The source references an `applications` table in IAM as a service-discovery registry for the Bene Portal; the entity page for the IAM service should document this dual role (access control + service discovery).
- No roles are defined for Bene users, which is architecturally notable — access control is entirely token-scoped rather than role-scoped. This design decision is worth capturing in the IAM entity page under Rationale.
- The reference to "tile rules" for Staff and Agent users points to `README.md#application-tiles`; synthesis of that sibling page should cross-reference this one.
