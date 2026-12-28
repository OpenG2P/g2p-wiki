---
title: Contracts that fail silently — Registry developer zone
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-contracts-that-fail-silently
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/contracts-that-fail-silently.md
related: []
tags:
  - registry
  - developer-zone
  - debugging
  - metadata
  - seed-sql
  - inbound-templates
  - outbound-templates
  - consent-scopes
  - master-data
  - awe
  - ci
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 1845e3f96df2164d7bc2ec09af5025ea341f1f1216e88917b82e64dd58b421b1
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/contracts-that-fail-silently
---
## Origin

GitBook documentation page under `products/registry/registry/developer-zone/building-a-registry/contracts-that-fail-silently.md` in the openg2p-documentation repository.

## Summary

This page documents eleven categories of "silent contract" in the OpenG2P registry platform — name-matching dependencies across files that the platform never type-checks. Each contract is stated as: what must match, what the symptom looks like when it breaks, and what automated check catches it. The contracts span ORM column names, seed SQL, Jinja template keys, Helm values, consent scope IDs, geography resolution, enums, translation keys, AWE policy keys, and platform table shapes. The page closes with a full CI check suite specification modelled on the Disability Registry's [`test_metadata_consistency.py`](https://github.com/OpenG2P/disability-registry/blob/develop/test/test_metadata_consistency.py), all of which run against the repository without needing a live cluster or database.

## Key claims

- A single field name must agree in four places: the SQLAlchemy column, the `widget-data-path`/`column-key` in `g2p_register_sections.sql`, Jinja template keys, and `reporting_views.sql`; mismatches produce blank fields with no error.
- Child register rows arrive in outbound templates keyed as `snake_case(register_mnemonic)` via `_to_snake_case()` in `g2p_register_hierarchical_service.py`; the function does not singularise or pluralise.
- Inbound template keys for non-master data are **section mnemonics** (`section_mnemonic` from `g2p_register_sections`), not table names, register mnemonics, or field groups; a wrong key is silently dropped, leaving detail tables empty.
- Consent scopes are catalogue scope IDs (`<controller>.<name>`); a typo or unknown controller prefix grants nothing, returning HTTP 200 with all fields null and no error logged.
- ORM `before_insert`/`before_update` listeners that build `search_text` and `record_name` do not fire for raw SQL; records loaded via raw SQL are unsearchable.
- Seed SQL runs with `ON_ERROR_STOP=0`, so a failed `INSERT` skips silently and the Job still exits 0; upgrading seed rows requires `ON CONFLICT … DO UPDATE`.
- Geography must be stored as a P-code from the Master Data Service (MDS) API; the `@validates` hook that builds `geo_code_hierarchy_json` is ORM-only, and slug-path ids match nothing, producing empty maps and geo charts with no error.
- Coded field dropdowns read live from Master Data; mismatches between MDS attribute IDs, `models/enums.py` values, loader/template codes, and country-pack codelists each produce distinct silent failures.
- `translation/domain.json` is read by nothing; translations reach the database only via `registry_languages.domain_translation` in seed SQL, and editing the JSON file alone has no effect.
- The AWE policy key is matched as a plain string across two separate databases (`meta_data/awe-integration/` vs `awe_meta_data/10_approval_policy.sql`); a mismatch leaves change requests pending forever with no explanation.
- `g2p_register_ui_tabs.tab_label` must match `^[a-z][a-z0-9_]*$`; a label like `Profile` seeds without error but causes `SYS-ERR-001 - UNEXPECTED_ERROR` on record open after the tab metadata is cached.
- All eleven checks can be implemented as [`test/test_metadata_consistency.py`](https://github.com/OpenG2P/disability-registry/blob/develop/test/test_metadata_consistency.py) and run with no cluster, database, or credentials in under a second.

## Terminology introduced

- **Silent contract** — a name-matching dependency across files that the platform never type-checks, whose failure produces no exception, 5xx, or failed deploy.
- **`widget-data-path`** — the JSON field in section seed SQL that binds a UI widget to an ORM column; last segment must equal the column name.
- **`column-key`** — an alternative binding field in section seed SQL, also keyed to an ORM column name.
- **`section_mnemonic`** — the identifier from `g2p_register_sections` used as the key for child-section data in inbound templates.
- **`_to_snake_case()`** — platform function in `g2p_register_hierarchical_service.py` that converts a register mnemonic (CamelCase) to the outbound template key.
- **`search_text`** — a denormalised column rebuilt by ORM listeners; raw-SQL loaders must populate it explicitly.
- **`geo_code_hierarchy_json`** — a JSONB column holding the resolved parent-chain for a geography record; must be written explicitly for raw-SQL loads.
- **`geo_pcode`** — the P-code identifier used by Master Data Service for geographic units; the only valid key type for geography resolution.
- **`registry_core_validate_attribute_values`** — a registry configuration flag that blocks saving a section if a coded field holds a value not present in Master Data.
- **`ON_ERROR_STOP=0`** — the `psql` flag used in the db-seed entrypoint, which causes statement failures to be skipped rather than aborting the script.
- **`tab_label`** — the `g2p_register_ui_tabs` column whose value must be a lowercase-underscore string and also a valid translation key.
- **`domain_translation`** — the JSON literal in `registry_languages` seed SQL that holds the UI string translations for a registry.
- **`RP_VERSION` pin** — an image/chart version pin that must be identical across all files; drift causes silent version mismatch.

## Cross-references

- Registry section metadata (`g2p_register_sections`, `g2p_register_sections.sql`)
- `g2p_register_hierarchical_service.py`
- Master Data Service (MDS) / openg2p-data country packs
- Disability Registry ([`test_metadata_consistency.py`](https://github.com/OpenG2P/disability-registry/blob/develop/test/test_metadata_consistency.py))
- Farmer Registry ([`test_data_scopes.py`](https://github.com/OpenG2P/farmer-registry/blob/develop/test/test_data_scopes.py))
- AWE (Automated Workflow Engine) integration metadata
- `G2PRegister`, `G2PGeo` ORM base classes
- `g2p_completion_score_computation_queue`, `g2p_register_scores` platform tables
- `g2p_register_ui_tabs`
- Partner Management policy (consent scope catalogue)
- Registry data scopes design page
- `G2PRegisterDefinition` concepts page

## Notes for synthesis

- The page is authoritative for the "what breaks silently" failure modes in a registry build; entity pages for the registry platform should reference these contracts rather than re-derive them.
- The `translation/domain.json` warning (§8 hint) is a known dead-code trap — the file is present in reference registries but wired to nothing; this is a potential contradiction with any source that implies it is load-bearing.
- The `awe_meta_data/` exception in §6 (untargeted `ON CONFLICT DO NOTHING` plus `WHERE EXISTS`) differs from the standard pattern and should be captured in any AWE integration entity page.
- The check suite specification is a complete, actionable CI contract; a playbook page for registry implementation Phase 1 should reference it.
- Several claims reference specific GitHub file paths (`disability-registry/blob/develop/test/test_metadata_consistency.py`, `farmer-registry/blob/develop/test/test_data_scopes.py`) that are live external URLs, not paths under `raw/`; these cannot be verified against ingested sources.

## Links in the source

- [openg2p-data](https://github.com/openg2p/openg2p-data)
