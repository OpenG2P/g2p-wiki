---
title: 'PBMS Odoo: Static Definitions'
type: source
slug: source-gitbook-pbms-design-pbms-odoo
sources:
  - gitbook/pbms/design/pbms-odoo.md
related: []
tags:
  - pbms
  - odoo
  - benefit-management
  - programs
  - static-configuration
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_hash: 27bd3e6d2d028c35d5c61e8a416c8c2a4d2632a8757028ac3658d6642a6199a7
source_urls:
  - 'https://docs.openg2p.org/products/pbms/design/pbms-odoo'
---
## Origin

GitBook documentation page at `gitbook/pbms/design/pbms-odoo.md`, part of the PBMS (Program and Benefit Management System) design section covering static/reference-data configuration within the Odoo-based PBMS platform.

## Summary

This page documents the static (reference-data) definitions that must be configured before operating a PBMS benefit program. It covers five configuration domains: Benefit Codes (products/services disbursed), Program Definitions (rules governing a benefit program), Geographic Administrative Zones (large and small spatial units for physical distribution), Warehouses (goods storage points mapped to zones and benefit codes), and Agencies (empanelled service providers mapped to small zones and benefit codes). The configurations for warehouses and agencies are only relevant when a program involves physical distribution of goods or services; purely digital cash programs can omit those. The page lists the primary Odoo/PostgreSQL tables involved for the two most detailed entities (Benefit Codes and Program Definitions) but leaves warehouse and agency table names blank.

## Key claims

- Benefit Codes are classified into five types: `CASH_DIGITAL`, `CASH_PHYSICAL`, `COMMODITY`, `SERVICE`, and `COMBINATION`.
- `CASH_DIGITAL` requires beneficiary financial addresses to be maintained in SPAR (ID-Account Mapper); measurement units are restricted to ISO currency codes.
- `CASH_PHYSICAL` assumes an agency and field-agent chain; funds are transferred directly to agency bank accounts.
- A Program Definition must reference a Target Registry; eligibility and entitlement rules are defined using that registry's attributes.
- The Target Registry must be exposed as an "ABSTRACT CLASS" inside the PBMS Odoo instance for rule configuration to work.
- Programs have separate Enrolment Frequency and Disbursement Frequency settings; disbursement is typically more frequent than enrolment (e.g., annual enrolment with monthly disbursement).
- A program supports multiple Benefit Codes, and each Benefit Code must have its own entitlement rule within the program.
- Geographic Administrative Zones are split into two levels: GAZ-Large (e.g., states, districts) and GAZ-Small (e.g., post codes, localities, streets). A beneficiary address must include both levels.
- Warehouses are mapped to GAZ-Large zones and to specific Benefit Codes; the platform automatically allocates warehouses during disbursement based on these mappings.
- Agencies are mapped to GAZ-Small zones and to specific Benefit Codes; the platform automatically allocates agencies during disbursement based on these mappings.
- Primary tables: `g2p_benefit_codes`, `g2p_program_definition`, `g2p_benefit_codes_g2p_program_definition_rel`, `g2p_eligibility_rule_definition`, `g2p_entitlement_rule_definition`.

## Terminology introduced

- **Benefit Code** — a product or service disbursed under a program; serves as a line item within a program, typed by disbursement mode.
- **CASH_DIGITAL** — benefit type for electronically credited cash; requires SPAR/ID-Account Mapper integration.
- **CASH_PHYSICAL** — benefit type for physically distributed cash via field agencies.
- **COMMODITY** — benefit type for physical goods (staples, grains, books, fuel, etc.).
- **SERVICE** — benefit type for government-provided services (e.g., health screenings).
- **COMBINATION** — benefit type bundling a commodity with a service (e.g., vaccine vial + administration).
- **Target Registry** — the beneficiary registry from which a program draws its eligible population; must be exposed as an abstract class in PBMS Odoo.
- **Enrolment Frequency** — how often the beneficiary list is refreshed under a program.
- **Disbursement Frequency** — how often benefits are paid/distributed under a program.
- **Eligibility Rules** — rules defining which registrants qualify as beneficiaries.
- **Entitlement Rules** — rules computing the entitlement quantity/value for a given beneficiary and benefit code.
- **GAZ-Large** — Geographic Administrative Zone – Large (state, district level).
- **GAZ-Small** — Geographic Administrative Zone – Small (post code, locality, street level); a sub-unit of a GAZ-Large.
- **Abstract Class** — the Odoo mechanism by which a Target Registry's attributes are made available to PBMS for rule configuration.

## Cross-references

- SPAR (ID-Account Mapper) — required for CASH_DIGITAL disbursement to resolve beneficiary financial addresses
- PBMS (Program and Benefit Management System) — the Odoo-based platform this configuration belongs to
- Social Registry / Target Registry — the beneficiary data source mapped to a program
- Civil Registry — mentioned as a possible integration channel for enrolment updates
- Warehouses and Agencies — operational entities involved in physical distribution programs

## Notes for synthesis

- The page does not provide table names for Warehouses or Agencies despite listing "Tables involved" headings for both — these sections are empty in the source. This is a gap.
- The description of how to make a Target Registry available as an "ABSTRACT CLASS" in PBMS Odoo is referenced as a separate document ("can be found in here") but no link or slug is given in this source.
- The relationship between enrolment cycles and self-service portals / Civil Registry API integration is mentioned but not detailed here; synthesis passes should look for a companion page.
- The automatic warehouse and agency allocation logic is described only at the configuration level; the disbursement-time allocation algorithm is not documented in this source.
- `COMBINATION` benefit type is illustrated with a vaccine example but no additional constraints or rule-definition guidance are given beyond what COMMODITY and SERVICE each provide individually.
