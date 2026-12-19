---
title: SPA Registry — README
type: source
slug: source-gitbook-products-registry-spa-registry-readme
sources:
  - gitbook/products/registry/spa-registry/README.md
related: []
tags:
  - spa-registry
  - financial-addresses
  - payments
  - beneficiary
  - spar
  - registry-platform
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9dee722f3c2ece7ce6b3cd783cfd6daf12c82dd2b96a1d71bada59efbd725911
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/spa-registry'
---
## Origin

GitBook page at `gitbook/products/registry/spa-registry/README.md`, part of the OpenG2P documentation for the SPA Registry product.

## Summary

The SPA Registry (Social Payment Accounts Registry) is a beneficiary financial-address store built on top of the OpenG2P Registry Platform, adding only the payment-account domain. It records each beneficiary's bank accounts, mobile wallets, and UPI addresses as structured, validated, versioned records with per-address priority ordering. It replaces the older SPAR mapper service, which stored a single flat ID-to-address string constructed by "strategies". Validation happens via penny-drop payments through G2P Bridge (for bank accounts) or account lookups (for UPI and wallets). Payment systems query it via the DCI partner API and receive active addresses in priority order. The product is under design; the requirements page tracks decisions taken and items still open.

## Key claims

- SPA Registry replaces SPAR; the key improvement is structured, validated, versioned address data versus SPAR's flat string mapping built by strategies.
- Built entirely on the OpenG2P Registry Platform — it contributes only the payment-account domain on top of the shared registry infrastructure.
- Address types are configuration-driven; each type names a handler that checks (validates) it.
- Addresses carry an integer priority; payment systems try priority 1 first. Addresses are never deleted, only made inactive.
- Bank-account validation uses a penny-drop payment routed through G2P Bridge (which requires a new `ACCOUNT_VALIDATION` envelope type). UPI and wallet addresses use account-lookup validation.
- Partners query by beneficiary ID over the DCI partner API and receive all active addresses in priority order.
- The beneficiary identifier can be encrypted at rest; a keyed hash supports exact-match search without decrypting.
- Every change to an address goes through the approval workflow — no auto-approval path exists.
- A Master Data Service holds the bank/branch directory, allowing staff and beneficiaries to select a bank and branch rather than type raw IFSC codes.

## Terminology introduced

- **SPA Registry** — Social Payment Accounts Registry; the product described in this document.
- **Financial address** — a payable endpoint for a beneficiary: bank account, mobile wallet, UPI address, or phone-number alias.
- **Address type** — a configuration record naming the handler that validates a given class of financial address (e.g., IFSC bank account, IBAN, UPI).
- **Provider** — a configured bank, wallet operator, or UPI handle that the programme can pay through.
- **Penny-drop validation** — a small test payment used to confirm a bank-account financial address is live and correct.
- **SPAR** — the predecessor service (a mapper of one ID-to-address string per beneficiary) that SPA Registry replaces.
- **Master Data Service** — a directory of banks and branches used to avoid free-text IFSC entry.

## Cross-references

- OpenG2P Registry Platform (the foundation this product extends)
- G2P Bridge (penny-drop payment execution and reconciliation; requires new `ACCOUNT_VALIDATION` envelope)
- SPAR (predecessor service being replaced)
- Master Data Service (bank/branch directory)
- DCI partner API (search interface used by payment systems)
- OpenG2P approval workflow (change-control mechanism applied to every address change)

## Notes for synthesis

- The product is **under design** — claims here reflect design intent, not shipped behaviour. Confidence in the requirements detail should stay medium until a shipped-state source is ingested.
- G2P Bridge needs a new `ACCOUNT_VALIDATION` envelope type to support penny-drop; this is an unresolved interface change worth tracking as a dependency.
- The structured-vs-flat-string distinction versus SPAR is the core architectural rationale and should be surfaced in any entity page for SPA Registry.
- The requirements page (`gitbook/products/registry/spa-registry/requirements/spa-registry-requirements.md`) is listed as the canonical detail source; it should be ingested to complete the entity picture.
