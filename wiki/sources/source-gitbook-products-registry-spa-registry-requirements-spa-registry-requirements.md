---
title: SPA Registry Requirements and Design Specification
type: source
slug: >-
  source-gitbook-products-registry-spa-registry-requirements-spa-registry-requirements
sources:
  - >-
    gitbook/products/registry/spa-registry/requirements/spa-registry-requirements.md
related: []
tags:
  - registry
  - spa-registry
  - financial-address
  - validation
  - penny-drop
  - g2p-bridge
  - mds
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 628e8a809af68bb0e3f2085375feed0d619cd291a8ace36e224e48810e0fa556
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/spa-registry/requirements/spa-registry-requirements
---
## Origin

GitBook requirements and design specification for the SPA Registry module, located at `gitbook/products/registry/spa-registry/requirements/spa-registry-requirements.md`.

## Summary

The SPA Registry (Social Payment Accounts Registry, `spa_registry`) is an extension of the registry-platform that stores structured, validated, versioned financial addresses for beneficiaries, replacing the older SPAR mapper service which held flat ID-to-FA strings. It introduces two registry tables (`g2p_register_beneficiary` and `g2p_register_financial_address`), two auxiliary configuration tables (`financial_address_types` and `financial_service_providers`), and a handler package that normalises and validates identifiers per financial address type. Financial addresses are validated via penny drop (bank accounts, using G2P Bridge) or via lookup connectors (UPI, wallets, phone aliases), with validation state tracked outside the change-request versioning flow. The document also covers encryption at rest using an environment flag, HMAC-SHA256 identifier hashing for exact-match search, MDS integration for bank/branch directories, and a Celery job architecture for validation scheduling, re-keying, and retirement checks. Several design decisions and open items are explicitly enumerated, including unresolved questions about Bridge sponsor-bank behaviour, lookup connector implementations, and identifier masking for the beneficiary portal.

## Key claims

- SPA Registry replaces SPAR mapper; SPAR used flat strings with format/regex "strategies" while SPA Registry uses structured, validated, versioned records.
- Built as an extension package on registry-platform via `REGISTRY_EXTENSION_MODULE`; change requests, approval workflow (AWE), Partner API, DCI search, staff UI, and consent-aware sharing all come from the platform unchanged.
- Two register tables: `g2p_register_beneficiary` (type `REGISTER`) and `g2p_register_financial_address` (type `TABLE`, child of beneficiary); one beneficiary may have multiple financial addresses.
- Two auxiliary configuration tables — `financial_address_types` and `financial_service_providers` — are not registers: no change requests, no version history.
- Financial address type determines the handler class and the validation method (`PENNY_DROP`, `LOOKUP`, or `NONE`).
- No database foreign keys on `financial_address_type`, `provider_code`, or the parent link; all references are validated programmatically by the domain service.
- `financial_address_identifier` is encrypted at rest when `financial_address_encryption_at_rest` is TRUE; an HMAC-SHA256 hash is always computed for exact-match search regardless of encryption setting.
- Validation status columns (`account_validation_status`, `account_validation_next_date`, `account_validation_last_validated_at`, `account_validation_name_match`) are **not versioned** — system jobs update them directly outside the change-request flow with no history rows written.
- Penny drop is paid by G2P Bridge using a dedicated Account-Validation sponsor account; Bridge gains a new `envelope_type` discriminator (`DISBURSEMENT` or `ACCOUNT_VALIDATION`).
- Lookup-based validation uses pluggable lookup connectors; connector implementations are per-deployment and not defined in this specification.
- `validate_domain_attributes` is validation-only; normalisation, provider derivation, hashing, and encryption happen in a SQLAlchemy persistence hook (`before_insert`/`before_update`), so change-request payloads hold the raw submitted identifier until approval.
- Handler package uses an explicit in-code `HANDLERS` dictionary; handler names from the database are never turned into dynamic import paths.
- MDS holds the bank/branch directory for IFSC-based lookups; this spec requests enhancements to the MDS API (parent filter, typeahead search, indexes) that do not yet exist.
- Addresses are never deleted; deactivated via `record_status`. Inactive records have NULL priority; priority 1 is highest among active records.
- Name mismatch (from penny drop or lookup) is a flag only — it never changes validation status.
- Staff API and Partner API return the unmasked (decrypted) identifier; masking for other channels (beneficiary portal) is an open item.
- No auto-approval of changes on any channel.

## Terminology introduced

- **FA (Financial address)** — one bank account, mobile wallet, or UPI address belonging to a beneficiary
- **Financial address type** — a row in `financial_address_types` (e.g., `IFSC-BANK-ACCOUNT`); determines the handler class and validation method
- **Handler** — a class that normalises, validates, masks, and optionally derives the provider for a specific financial address type
- **Provider** — a bank, wallet operator, or UPI handle registered in `financial_service_providers`; codes are globally unique across namespaces
- **Penny drop** — a very small payment to an account to verify it exists and accepts credits
- **Lookup** — a query to a bank, operator, or network confirming an address exists and returning the holder's name; no money moves
- **Run** — one execution of the penny-drop dispatch step, mapped to one Bridge envelope
- **Sponsor account** — the bank account Bridge pays from; a dedicated Account-Validation sponsor account is distinct from the disbursement sponsor account
- **MDS (Master Data Service)** — the OpenG2P service holding versioned reference data, here the bank and branch directory
- **SPA Registry** — the Social Payment Accounts Registry; the `spa_registry` module that replaces the SPAR mapper

## Cross-references

- registry-platform (base models `G2PRegister`, history twins, intake forms, change requests, AWE, Partner API, DCI search, staff UI)
- SPAR mapper service (predecessor replaced by SPA Registry)
- G2P Bridge (penny-drop payments, `envelope_type` extension, sponsor account management)
- Master Data Service / MDS (bank and branch directory via `g2p_attributes` / `g2p_attribute_values`)
- Celery (beat and worker job infrastructure for validation, re-keying, retirement checks)
- DCI (sync-search protocol used in the Partner API)
- WebSub (change event publishing on financial address approval)
- NPCI / RBI (authoritative sources for IFSC bank codes, UPI handles)

## Notes for synthesis

- Several open items are explicitly unresolved: sponsor bank behaviour under penny drop including charges and rejection handling (O6); which lookup connector implementations exist and where they run (O7); whether change-request payloads should be encrypted (O8); identifier masking for the beneficiary portal and other channels (O9).
- The source was **truncated** mid-sentence in section 6.5.1 (`penny_drop_queue` schema); sections 7 (Bridge integration), 8 (Bridge changes), 9–12 (staff UI widgets, Celery job definitions, Partner API, configuration) are absent from this ingested copy. The entity synthesis pass should treat Bridge integration, job scheduling, and UI configuration as partially captured only.
- This is a requirements/design specification, not an implementation report; handler classes, Celery jobs, and persistence hooks described may not yet be implemented.
- Table naming convention is an unresolved internal inconsistency: the reference extension uses plural names (`g2p_register_households`); this spec requests singular names. The entity synthesis pass should flag this when describing the data model.
- MDS enhancements E1–E5 are requirements placed on MDS, not existing capabilities; entity pages for both SPA Registry and MDS should note that parent filtering and typeahead are not yet available in MDS.
- The document states explicitly that beneficiary `foundational_id` may be NULL (sample record bn-003 has NULL); uniqueness of `foundational_id` is enforced programmatically only among non-NULL values — the entity page should note this edge case.
