---
title: 'PBMS Odoo: Static Definitions'
type: source
slug: source-gitbook-pbms-design-pbms-odoo
sources:
  - gitbook/pbms/design/pbms-odoo.md
related:
  - entity-pbms
  - entity-spar
tags:
  - pbms
  - odoo
  - benefit-codes
  - programs
  - geography
  - agencies
  - warehouses
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: dbe40ad3c71f038a81501e974f2ea9b8b42759746a3d74c3bbf08c14e80c121f
source_urls:
  - https://docs.openg2p.org/products/pbms/design/pbms-odoo
---
## Origin

GitBook page at `gitbook/pbms/design/pbms-odoo.md`, part of the PBMS design documentation describing the static reference-data entities that must be configured in the PBMS Odoo instance before programs can operate.

## Summary

This source documents the five categories of static configuration required in PBMS Odoo: benefit codes, program definitions, geographic administrative zones (large and small), warehouses, and agencies. Benefit codes classify the type of benefit being disbursed (cash digital, cash physical, commodity, service, or combination) and are referenced by programs. Program definitions bind a target registry, enrolment/disbursement frequencies, benefit codes, eligibility rules, and entitlement rules into a single configurable entity. Geographic zones (GAZ-Large and GAZ-Small) are used when physical distribution is involved; warehouses and agencies are then mapped to these zones and to specific benefit codes so that disbursement can automatically allocate them at runtime.

## Key claims

- Benefit codes are classified into five types: CASH_DIGITAL, CASH_PHYSICAL, COMMODITY, SERVICE, and COMBINATION; CASH_DIGITAL and CASH_PHYSICAL are restricted to ISO currency codes as the measurement unit.
- CASH_DIGITAL benefit distribution requires beneficiary financial addresses to be maintained in SPAR (ID-Account Mapper).
- A program definition must reference a target registry, which must be exposed as an "ABSTRACT CLASS" in the PBMS Odoo instance to support eligibility and entitlement rule definition against registry attributes.
- Programs have separate enrolment frequency and disbursement frequency settings; disbursement is typically more frequent than enrolment (e.g., annual enrolment, monthly disbursement).
- Each benefit code associated with a program requires its own distinct entitlement rule.
- A beneficiary address for physical distribution must contain both a GAZ-Large and a GAZ-Small component.
- Warehouses are mapped to GAZ-Large zones and to benefit codes; the platform uses these mappings to auto-allocate warehouses during disbursement.
- Agencies are mapped to GAZ-Small zones and to benefit codes; the platform uses these mappings to auto-allocate agencies during disbursement.
- Key tables: `g2p_benefit_codes`, `g2p_program_definition`, `g2p_benefit_codes_g2p_program_definition_rel`, `g2p_eligibility_rule_definition`, `g2p_entitlement_rule_definition`.

## Terminology introduced

- **Benefit Code** — a configured product/service type that a program disburses, classified by distribution modality (CASH_DIGITAL, CASH_PHYSICAL, COMMODITY, SERVICE, COMBINATION).
- **CASH_DIGITAL** — cash benefit distributed electronically into bank accounts or mobile wallets; requires SPAR financial address mapping.
- **CASH_PHYSICAL** — cash distributed physically through an agency/field-agent chain; department transfers funds directly to agency bank accounts.
- **COMBINATION** — benefit type bundling a commodity and a service (e.g., a vaccine vial plus administration service).
- **Target Registry** — the registry whose beneficiary attributes are used to define eligibility and entitlement rules for a program; must be registered as an Abstract Class in PBMS Odoo.
- **Enrolment Frequency** — how often the beneficiary list under a program is refreshed via a new enrolment cycle.
- **Disbursement Frequency** — how often disbursements are made under a program; independent of enrolment frequency.
- **GAZ-Large (Geographic Administrative Zone - Large)** — a coarse geographic unit (e.g., state, district) used to scope physical distribution.
- **GAZ-Small (Geographic Administrative Zone - Small)** — a fine-grained zone within a GAZ-Large (e.g., post code, locality, street); used for agency allocation.
- **Agency** — an empanelled third-party organisation with field presence that physically distributes goods/services on behalf of a program department; mapped to GAZ-Small zones and benefit codes.
- **Warehouse** — a storage facility for physical goods; mapped to GAZ-Large zones and benefit codes for automatic allocation during disbursement.

## Cross-references

- SPAR (ID-Account Mapper) — required for CASH_DIGITAL financial address resolution
- Social Registry / Target Registry — the beneficiary data source referenced by program definitions
- PBMS (Program and Benefit Management System) — the overall system this configuration belongs to
- Odoo — the ERP platform on which PBMS is built

## Notes for synthesis

- The source references an external link ("can be found in here") for instructions on making the Target Registry available as an Abstract Class in PBMS Odoo; this link is broken (`/broken/files/...`) and the content is unavailable — the Abstract Class registration mechanism is not documented in this source.
- Tables for Geographic Administrative Zones and Warehouses are mentioned in "Tables involved" headers but left blank — table names for geo zones and warehouse entities are not captured here.
- The source is UI-oriented (many screenshot references) and focuses on configuration flows rather than API or integration details; deeper schema information will require the migration files.
- The COMBINATION benefit type example (vaccine vial + administration) implies a multi-line entitlement rule model, but the source does not detail how commodity and service sub-entitlements are structured within a COMBINATION code.
