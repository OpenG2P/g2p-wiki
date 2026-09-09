---
title: 'Disability Registry: Customisation'
type: source
slug: source-gitbook-products-registry-disability-registry-customisation
sources:
  - gitbook/products/registry/disability-registry/customisation.md
related: []
tags:
  - disability-registry
  - customisation
  - configuration
  - country-pack
  - seed-metadata
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 76a567ba561dd050085288c0990f91d9f5a0ff973ba2a619c8fff29237af781e
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/disability-registry/customisation
---
## Origin

GitBook page at `gitbook/products/registry/disability-registry/customisation.md`, part of the OpenG2P Disability Registry product documentation.

## Summary

This source describes the four-layer customisation model for the Disability Registry, ordered from cheapest to most expensive: environment (Helm values), country pack (Master Data Service), seed metadata (SQL in the extension + db-seed rebuild), and domain code (Python + full image rebuild). The core principle is that the registry ships country-agnostic and most national adaptations should be achievable without a code fork. It covers geography and code-list loading via Master Data, programme configuration, field-level metadata changes, assessment vocabulary (Washington Group scale and severity bands), disability certificate lifecycle, branding/theme, approval workflow policy, and DCI data-sharing scope management. Specific constraints are documented to prevent silent failures — field names must agree in four places, generated SQL must not be hand-edited, and certain elements (register mnemonics, frozen UUIDs, the SUPPORT_NEED eligibility gate) must not be changed.

## Key claims

- The registry ships with no country declared anywhere; geography and code lists are loaded from a Master Data Service country pack, not from the registry chart.
- `loadAttributes` and `syncGeoWidgets` Helm flags drive code-list and geography-dropdown synchronisation from Master Data at install time, without a code rebuild.
- `PROGRAM_NAME` is a code list, not an enum, so programme names can be replaced from a country pack or via the staff portal under Configuration → Attributes without a rebuild.
- Adding a new field is a seed-metadata change only if the underlying column already exists; if not, it requires adding the column to the model mixin (covering register, history, and intake tables), the Pydantic schema, and then the metadata.
- Field names must agree in four places — ORM column, section JSON (`g2p_register_sections.sql`), DCI templates, and reporting views — and mismatches produce silent blank fields or missing keys, never an error.
- Dropdown values in `meta_data/lookup-data/*_defaults.sql` are generated from domain enums by script; hand-editing the SQL causes silent save failures or unreachable options, and CI fails if the checked-in SQL is stale.
- `impairment_level` ships as the Washington Group four-point scale (NO_DIFFICULTY … CANNOT_DO_AT_ALL) for international census compatibility; `disability_status_level` ships as MILD / MODERATE / SEVERE / PROFOUND for certification-board assignment.
- The master register carries certificate and reassessment date fields; a lapsed certificate is a valid state by design, because renewal-drive targeting needs that population.
- Verifiable credentials for disability certificates ship unconfigured on purpose — issuing one is a legal act tied to a country's certification regime, and activation requires adding rows to `g2p_registry_vc_configurations.sql` and `g2p_input_mechanisms.sql`.
- The shipped theme (`#1F4E79` on white, 8.6:1 contrast ratio) is chosen for WCAG 2.1 AA compliance; the OpenG2P yellow `#EABB13` on white is approximately 1.8:1 and insufficient for body text.
- The approval workflow seeds a two-stage policy (case officer → disability assessment officer) with `forbid_self_approval` and `forbid_repeat_approvers` both enabled, stricter than the platform's reference registry.
- The top-level keys of `templates/dr_person_to_dci.json.j2` define consent scopes; renaming a key silently revokes access for every partner consented to the old name.
- The PII posture withholds names, identifiers, certificate numbers, and programme names from all reporting views; `program_name` is excluded because paired with disability attributes in thin geography it becomes an indirect identifier.
- Register mnemonics and their frozen UUIDs, `fixtures.py` symbol names in the sanity suite, and the `SUPPORT_NEED` score as an eligibility gate must not be changed.

## Terminology introduced

- **Country pack** — a data bundle loaded into the Master Data Service that provides geography hierarchy, code lists, and programme names for a specific country.
- **`loadAttributes`** — Helm flag that copies code lists from the Master Data country pack into the registry at db-seed time.
- **`syncGeoWidgets`** — Helm flag that rewrites location dropdowns to match the hierarchy depth and level names held in Master Data.
- **Seed metadata** — configuration stored as SQL (section JSON, attribute rows, lookup data) that controls which fields appear on which screen and with which options; changes require only a db-seed rebuild, not a full image rebuild.
- **`impairment_level`** — field carrying the Washington Group four-point functional difficulty scale.
- **`disability_status_level`** — field carrying the certification-board severity band (MILD / MODERATE / SEVERE / PROFOUND).
- **AWE (Approval Workflow Engine)** — the platform component whose metadata (`awe_meta_data/`) seeds the two-stage disability registry approval policy.
- **`SUPPORT_NEED` score** — a composite score on the registry record that may be re-weighted but must not be wired to entitlement gating.
- **`dr_person_to_dci.json.j2`** — Jinja2 template whose top-level keys define the DCI data-sharing consent scopes.
- **`forbid_self_approval` / `forbid_repeat_approvers`** — AWE policy flags that prevent a single official from both recording and approving a disability status.

## Cross-references

- Master Data Service (geography seeding, code list loading)
- DCI (Data and Credential Interoperability) — templates and data-sharing scopes
- Washington Group Short Set on Functioning — international standard for `impairment_level` values
- OpenG2P staff portal — Configuration → Attributes UI for programme name editing
- Disability Registry developer zone: "Contracts that fail silently" page (referenced for field-name agreement rules)
- Verifiable credentials infrastructure (`g2p_registry_vc_configurations.sql`, `g2p_input_mechanisms.sql`)
- OpenG2P theme factory (`68721343-ea47-4675-94da-0437d688e9fe`)
- `test/test_metadata_consistency.py` — the shipped consistency test that enforces four-place field-name agreement

## Notes for synthesis

- The four-layer model (Environment → Country pack → Seed metadata → Domain code) is the canonical framework for advising operators on where to make changes; entity and playbook pages for the Disability Registry should reference this hierarchy.
- The "silent failure" pattern (mismatched field names, stale generated SQL) is significant for operator guidance — it implies that integration testing is mandatory after any customisation, not optional.
- The deliberate exclusion of `program_name` from reporting views on PII/re-identification grounds is a notable design decision worth surfacing in a concept page on PII posture or data sharing.
- The claim that verifiable credentials ship unconfigured "on purpose" because issuance is a legal act is a rationale worth preserving in any entity page for the Disability Registry, as it explains what would otherwise look like an incomplete feature.
- The approval workflow being deliberately stricter than the platform reference registry is a design decision with a stated reason (disability status determines entitlement); this should be captured in the registry entity page under Rationale.
