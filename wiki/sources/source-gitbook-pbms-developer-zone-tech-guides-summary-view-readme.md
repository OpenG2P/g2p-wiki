---
title: PBMS Summary View — Tech Guide
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-summary-view-readme
sources:
  - gitbook/pbms/developer-zone/tech-guides/summary-view/README.md
related:
  - entity-pbms
tags:
  - pbms
  - odoo
  - summary-view
  - developer-guide
  - ui
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 960f9bd0e501da47782738981d484bc607daeaf231c9f570e34e5f505e236d6e
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/summary-view'
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/summary-view/README.md`, part of the PBMS developer zone tech guides.

## Summary

The PBMS Odoo UI includes a Summary View rendered when a user clicks the "View Eligibility/Entitlement List" button on a beneficiary list wizard. The view is driven by `_compute_summary_lines` in `bgtask_summary_wizard.py`, which clears existing lines, fetches configuration for the staff portal API, constructs a signed request payload, and POSTs to the `/summary` endpoint. The JSON response is parsed into two top-level blocks — `beneficiary_list_summary` and `registry_summary` — whose keys are iterated and stored as key-value pairs in the `g2p.api.summary.line` model, tagged by `summary_type` (general, eligibility, or entitlement). This dynamic key-value design avoids hard-coded column headers and makes the view easy to customise.

## Key claims

- The summary view is triggered by `_compute_summary_lines` on click of the "View Eligibility/Entitlement List" button.
- Before issuing the API call, existing lines are cleared with the Many2many command `[(5, 0, 0)]`.
- Configuration parameters `staff_portal_api_url` and `keymanager_sign_application_id` are fetched from system parameters to construct the request.
- The request payload carries `beneficiary_list_id` and `target_registry`; it is signed via `keymanager.provider` before the POST to `/summary`.
- The response contains two sections: `beneficiary_list_summary` (general list-level metrics) and `registry_summary` (optional type-specific fields).
- Dictionary-valued keys (mapping `benefit_code_id` → value) resolve `benefit_mnemonic` and `measurement_unit`; scalar-valued keys are formatted with thousands separators.
- Summary type assignment: lines from `beneficiary_list_summary` are tagged `'entitlement'` when dict-valued; scalar lines become `'general'` or `'eligibility'`. Lines from `registry_summary` may be `'eligibility'` or `'entitlement'` depending on context.
- Lines are stored in the `g2p.api.summary.line` model with fields: `wizard_id` (Many2one), `key`, `value`, `summary_type` (selection: general / entitlement / eligibility).
- The Odoo view XML groups lines into three `<group>` blocks — General, Eligibility, Entitlement — each backed by a computed filtered relation on the wizard.
- The key-value storage pattern (rather than hard-coded columns) is the explicit design rationale for extensibility.

## Terminology introduced

- **summary lines** — key-value records in `g2p.api.summary.line` representing one metric each, tagged by `summary_type`.
- **`summary_type`** — selection field classifying a summary line as `general`, `eligibility`, or `entitlement`.
- **`beneficiary_list_summary`** — top-level JSON block in the `/summary` response carrying overall list-level metrics.
- **`registry_summary`** — top-level JSON block in the `/summary` response carrying optional type-specific (registry-level) metrics.
- **`_compute_summary_lines`** — the Odoo computed method that drives the full fetch-parse-store cycle for the summary view.
- **`bgtask_summary_wizard`** — the Odoo wizard model hosting summary line computation, located at `odoo/g2p_pbms/models/beneficiary_list/bgtask_summary_wizard.py`.

## Cross-references

- PBMS staff portal API (`/summary` endpoint)
- Keymanager provider service (payload signing)
- Registry connectors example implementation workflow (JSON response schema context)
- `g2p.api.summary.line` Odoo model
- `g2p_pbms` Odoo module

## Notes for synthesis

- The source references a related page (`registry-connectors/example-implementation-workflow.md`) for the JSON response schema; that page should be cross-linked when the registry-connectors source is ingested.
- The `summary_type` assignment logic for `registry_summary` lines is described as context-dependent ("may use eligibility or entitlement depending on context") without a precise rule — this is an ambiguity for any entity page covering the summary model.
- No version or module version information is provided; confidence in exact field names is high but tied to the `develop` branch of the `pbms` repo at ingest time.
