---
title: SPAR Beneficiary Portal (Self-Service)
type: source
slug: source-gitbook-spar-features-spar-self-service
sources:
  - gitbook/spar/features/spar-self-service.md
related:
  - entity-openg2p-deployment
  - entity-spar
tags:
  - spar
  - beneficiary-portal
  - self-service
  - financial-address
  - oidc
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c6d06c6ed9e322bfcd0b70ec439d4abc15e593281ca40922c637a78f660ef5fc
source_urls:
  - 'https://docs.openg2p.org/latest/spar/features/spar-self-service'
---
## Origin

GitBook page at `gitbook/spar/features/spar-self-service.md`, part of the SPAR features documentation.

## Summary

The SPAR Beneficiary Portal allows beneficiaries to view and update their own financial address in the registry. From v2.0 onward it is delivered as a single API-only component (`openg2p-spar-bene-portal-api`), replacing the previous Self-Service API plus ReactJS UI bundle; implementing organisations are expected to build or integrate their own front-end. The portal supports OIDC/OAuth2.0 login via National ID, a directory of financial institutions and branches, and strategy definitions (Construct & De-Construct) for assembling a financial address from component attributes. The underlying DFSP model uses three entity types: BANK, BRANCH, and WALLET-PROVIDER.

## Key claims

- From v2.0, the Beneficiary Portal is API-only (`openg2p-spar-bene-portal-api`); the earlier Self-Service API + ReactJS UI has been replaced.
- Implementing organisations must build or integrate their own front-end on top of the portal APIs.
- Beneficiaries authenticate via an OIDC-OAuth2.0 login provider using their National ID.
- The portal provides a directory of financial institutions and branches to help beneficiaries specify a full financial address.
- Financial address construction is governed by named strategies (Construct & De-Construct) that assemble attributes: Bank Name, Bank Code, Branch Code, Branch Name, Account Number for bank accounts; Wallet Provider Code, Wallet Provider Name, Email Address, Phone Number for wallets.
- Search APIs exist for banks, branches, and wallet providers.
- Beneficiaries may change their destination account or wallet an unlimited number of times.
- The simplified DFSP model recognises exactly three entity types: BANK, BRANCH, and WALLET-PROVIDER.

## Terminology introduced

- **Beneficiary Portal API** — the API-only component (`openg2p-spar-bene-portal-api`) that replaces the earlier self-service UI+API bundle from v2.0 onward.
- **Financial address** — the complete destination payment identifier assembled from institution and account/wallet attributes.
- **Construct / De-Construct strategy** — named rules defining how financial address attributes are assembled into or parsed from a financial address string.
- **DFSP (Digital Financial Service Provider)** — the simplified model covering BANK, BRANCH, and WALLET-PROVIDER entities within SPAR.
- **BANK / BRANCH / WALLET-PROVIDER** — the three entity types in the SPAR DFSP model.

## Cross-references

- SPAR (Social Payments Account Registry) — the registry this portal operates against.
- openg2p-spar-bene-portal-api — the repository delivering the Beneficiary Portal API component.
- OIDC/OAuth2.0 Login Provider — external identity provider used for beneficiary authentication via National ID.
- National ID — the credential beneficiaries use to log in.

## Notes for synthesis

- The document does not specify which OIDC providers are supported or how the OIDC integration is configured; entity synthesis should cross-reference SPAR deployment or configuration docs.
- The v2.0 architectural shift (dropping the bundled ReactJS UI) is a significant design decision worth capturing in the SPAR entity page's Rationale section.
- No API path details are provided; the source is prose-only — no machine-readable spec referenced here.
