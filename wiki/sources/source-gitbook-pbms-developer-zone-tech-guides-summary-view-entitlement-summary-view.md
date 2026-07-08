---
title: Entitlement Summary View
type: source
slug: >-
  source-gitbook-pbms-developer-zone-tech-guides-summary-view-entitlement-summary-view
sources:
  - >-
    gitbook/pbms/developer-zone/tech-guides/summary-view/entitlement-summary-view.md
related:
  - entity-pbms
tags:
  - pbms
  - entitlement
  - summary-view
  - odoo
  - developer-guide
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 417adf851dcb4c7425f01754e9561bc41aa59c7c1bdc7a82ed65d6e1fa4438f0
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/summary-view/entitlement-summary-view
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/summary-view/entitlement-summary-view.md`, part of the PBMS developer zone tech guides on summary views.

## Summary

Entitlement summary data in PBMS is sourced from two API response structures: `beneficiary_list_summary` fields (e.g., `total_disbursement_quantity`, `average_entitlement_per_registrant`, benefit-code-keyed values) and `registry_summary` dictionary entries — both tagged with `summary_type='entitlement'`. These are processed by a generic `_compute_summary_lines` loop and stored as records in the `g2p.api.summary.line` Odoo model. The UI summary view (e.g., wizard results page) then aggregates or lists these lines for inspection. To add a new entitlement metric, developers extend the data model and ensure the benefit code exists in `g2p.benefit.codes`; no changes to the core loop are required. Extensions should be bundled as separate Odoo modules inheriting core models and views.

## Key claims

- Entitlement metrics originate from `beneficiary_list_summary` fields and/or `registry_summary` dictionary entries, both identified by `summary_type='entitlement'`.
- The `_compute_summary_lines` generic loop handles the `benefit_code_id → value` dictionary pattern for all entitlement fields without requiring modification.
- Entitlement summary records are stored in the `g2p.api.summary.line` Odoo model.
- Measurement units are resolved via `benefit_mnemonic` lookup in `g2p.benefit.codes`; adding a new unit requires updating `measurement_unit` on the benefit code record, not the loop logic.
- New entitlement metrics should be bundled in a separate Odoo module (model inheritance + view extension) to keep core code untouched and upgradeable.
- The same numeric formatting and title-casing logic used for eligibility summary lines applies to entitlement lines.

## Terminology introduced

- `summary_type='entitlement'` — tag applied to API response fields and `registry_summary` entries to route them into entitlement summary processing.
- `g2p.api.summary.line` — Odoo model where processed summary lines (both eligibility and entitlement) are stored.
- `_compute_summary_lines` — generic loop method that processes `benefit_code_id → value` dictionaries into summary line records.
- `g2p.benefit.codes` — Odoo model holding benefit code definitions including `benefit_mnemonic` and `measurement_unit`.
- `BeneficiaryListSummaryFarmer` — example custom summary model that can be extended to capture new entitlement metrics.

## Cross-references

- PBMS eligibility summary view (shares formatting logic and `g2p.api.summary.line` storage with entitlement summary)
- Benefit codes configuration (`g2p.benefit.codes`)
- PBMS wizard results page (UI consumer of summary lines)

## Notes for synthesis

The source describes entitlement summary as a close parallel to eligibility summary, sharing the same storage model and formatting logic. The extension pattern (separate Odoo module, model inheritance) is a recurring developer-guide theme in PBMS tech guides. No contradictions detected; the guidance is prescriptive and clear. A synthesiser building an entity page for PBMS should note that `g2p.api.summary.line` serves as a unified store for multiple summary types distinguished by the `summary_type` discriminator field.
