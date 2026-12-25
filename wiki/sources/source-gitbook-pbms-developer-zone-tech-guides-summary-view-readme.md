---
title: PBMS Summary View (Developer Guide)
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-summary-view-readme
sources:
  - gitbook/pbms/developer-zone/tech-guides/summary-view/README.md
related: []
tags:
  - pbms
  - odoo
  - summary-view
  - developer-guide
  - beneficiary-list
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 1349beec7a62da61b43bd3be7c26131099499aaafdd3cb183bfe67680471f293
source_urls:
  - https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/summary-view
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/summary-view/README.md`, part of the PBMS developer zone tech guides.

## Summary

This page explains the Summary View feature in the PBMS Odoo user interface, specifically how summary lines are computed and rendered when a user clicks the "View Eligibility/Entitlement List" button. The computation is handled by `_compute_summary_lines` in [`bgtask_summary_wizard.py`](https://github.com/OpenG2P/pbms/blob/develop/odoo/g2p_pbms/models/beneficiary_list/bgtask_summary_wizard.py#L269), which clears existing lines, fetches configuration parameters, constructs a signed API request to the PBMS staff portal `/summary` endpoint, and parses the JSON response into typed key-value lines stored in the `g2p.api.summary.line` model. Summary lines are categorised into three `summary_type` values — `general`, `eligibility`, and `entitlement` — and rendered as grouped read-only trees in the Odoo form view XML. The key-value pair design avoids hard-coded column headers, making customisation straightforward without schema changes.

## Key claims

- Summary line computation is triggered onclick of the "View Eligibility/Entitlement List" button via `_compute_summary_lines` in [`g2p_pbms/models/beneficiary_list/bgtask_summary_wizard.py`](https://github.com/OpenG2P/pbms/blob/develop/odoo/g2p_pbms/models/beneficiary_list/bgtask_summary_wizard.py#L269).
- The method clears existing lines with `wizard.summary_line_ids = [(5, 0, 0)]` before recomputing.
- Configuration parameters `staff_portal_api_url` and `keymanager_sign_application_id` are fetched at runtime to construct the API request.
- The payload carries `beneficiary_list_id` and `target_registry` fields, signed via the `keymanager.provider` service before POSTing to the `/summary` endpoint.
- The JSON response has two top-level parts: `beneficiary_list_summary` (general summary fields) and `registry_summary` (optional type-specific fields).
- Dictionary values in the response (mapping `benefit_code_id` → value) are resolved to `benefit_mnemonic` and `measurement_unit`; scalar values are formatted with thousands separators.
- Lines from `beneficiary_list_summary` receive `summary_type='entitlement'`; lines from `registry_summary` may be `'eligibility'` or `'entitlement'` depending on context; scalar general metrics receive `summary_type='general'`.
- Lines are written back into the wizard as Many2many commands `[(0, 0, {...})]`.
- The `g2p.api.summary.line` model has four fields: `wizard_id` (Many2one), `key`, `value`, and `summary_type` (selection: general / entitlement / eligibility).
- The Odoo view XML renders three separate `<group>` sections — General, Eligibility, Entitlement — each backed by a filtered computed field on the wizard (`summary_general_line_ids`, `summary_eligibility_line_ids`, `summary_entitlement_line_ids`).

## Terminology introduced

- **Summary lines** — key-value rows stored in `g2p.api.summary.line`, representing computed metrics for a beneficiary list; categorised by `summary_type`.
- **`summary_type`** — selection field controlling which section of the Summary tab a line appears in: `general`, `eligibility`, or `entitlement`.
- **`beneficiary_list_summary`** — top-level key in the `/summary` API response containing overall list metrics.
- **`registry_summary`** — top-level key in the `/summary` API response containing type-specific (registry-level) metrics.
- **`_compute_summary_lines`** — the Odoo compute method on `bgtask_summary_wizard` that orchestrates the full summary fetch-and-render cycle.

## Cross-references

- PBMS Odoo module (`g2p_pbms`)
- PBMS Staff Portal API (`/summary` endpoint)
- Key Manager service (`keymanager.provider`) used for payload signing
- Beneficiary list model referenced via `beneficiary_list_id`
- Registry connector example implementation workflow (linked from the source for the JSON response schema)

## Notes for synthesis

- The source references an external link to `../registry-connectors/example-implementation-workflow.md#3-add-the-summary-model-schema-and-computation` for the JSON response format; that page should be ingested to fully characterise the response schema.
- The logic for assigning `summary_type` from `registry_summary` is described as context-dependent ("may use 'eligibility' or 'entitlement' depending on context") without a precise rule; the actual logic lives in [`bgtask_summary_wizard.py`](https://github.com/OpenG2P/pbms/blob/develop/odoo/g2p_pbms/models/beneficiary_list/bgtask_summary_wizard.py#L269) and would need a code read to clarify.
- Two UI screenshots are referenced (assets/image (85).png and image (86).png) but are not reproduced here; they show the button trigger and the rendered summary tab respectively.
