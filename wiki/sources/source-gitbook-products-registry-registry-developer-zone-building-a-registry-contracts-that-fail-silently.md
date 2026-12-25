---
title: Contracts that Fail Silently — Registry Developer Zone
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
  - contracts
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e4ff889834230beb81f23632fb3c10a314fe0dbd5113fe7eadd510d735157697
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/contracts-that-fail-silently
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/contracts-that-fail-silently.md` in the OpenG2P documentation repository.

## Summary

This page catalogues 11 "silent contracts" in the OpenG2P registry platform — name agreements that span multiple files which never import each other (ORM models, seed SQL, Jinja templates, Helm values) and produce no exception, HTTP error, or failed deploy when violated. Each contract is stated as: what must match, the symptom when it breaks, and a repository-level check (no cluster or database needed) that catches it before shipping. The page is authored for registry builders working through the developer zone and is intended to be paired with a CI test file `test/test_metadata_consistency.py`.

## Key claims

- A single field name is a four-way contract across the SQLAlchemy model, section seed SQL (`widget-data-path`/`column-key`), Jinja template key, and reporting view SQL — a mismatch renders a permanently blank widget with no error.
- Child register rows arrive in outbound templates keyed by `snake_case(register_mnemonic)` as produced by `_to_snake_case()` in `g2p_register_hierarchical_service.py`; it does not singularise or pluralise.
- Inbound template keys for non-master-register sections must be the `section_mnemonic` from `g2p_register_sections`, not the table name, register mnemonic, or field group — a mismatched key is silently dropped, leaving every detail table empty after ingestion.
- A consent scope string must exactly match a scope ID in the data-scopes catalogue; a typo or renamed section causes every field to render null with HTTP 200 and no error anywhere.
- ORM `before_insert`/`before_update` listeners that build `search_text`, `record_name`, and `geo_code_hierarchy_json` fire only for ORM writes — raw SQL loaders must build these fields explicitly or records become unfindable.
- The db-seed entrypoint runs with `ON_ERROR_STOP=0`, so a duplicate-key error aborts the file silently and exits 0, leaving metadata partially applied across upgrades.
- Geography must be stored as a P-code (from Master Data) with an explicitly resolved hierarchy; computed slug-paths match nothing and produce empty maps and geo charts with correct-looking demographic data.
- Datasets (dropdown options) are served live from Master Data; mismatches between MDS attribute IDs, model enums, and loader/template codes each produce a different silent failure (empty dropdown, field refuses to save, unreachable value, or uneditable section).
- `translation/domain.json` in reference registries is read by nothing; translations reach the database only via `registry_languages.domain_translation` in seed SQL.
- AWE approval-policy binding is a string join across two databases (`policy_key` in registry metadata vs. AWE seed SQL); a mismatch leaves change requests pending forever.
- `g2p_register_ui_tabs.tab_label` must match `^[a-z][a-z0-9_]*$` and have a translation entry; a mixed-case label seeds without complaint but causes `SYS-ERR-001` after the platform caches tab metadata.
- All 15 listed consistency checks run in well under a second from the repository alone and should be wired into CI on every push.

## Terminology introduced

- **Silent contract** — a name agreement across files that never import each other; violation produces no exception or failed deploy.
- **`widget-data-path`** — the JSON field in section seed SQL that binds a UI widget to an ORM column, identified by its last path segment.
- **`column-key`** — an alternative binding field in section seed SQL for direct column references.
- **`section_mnemonic`** — the string identifier of a register section in `g2p_register_sections`; used as the key in inbound template JSON for non-master fields.
- **`_to_snake_case()`** — the platform function in `g2p_register_hierarchical_service.py` that derives the template key for child register rows from the register mnemonic.
- **`search_text`** — a denormalised ORM-managed column used for DCI and staff-portal search; not built by raw SQL writes.
- **`geo_code_hierarchy_json`** — a JSONB column holding the resolved geographic hierarchy, built by an ORM `@validates` hook; must be written explicitly by raw SQL loaders.
- **P-code** — the geographic unit identifier used by Master Data Service; not a computed slug.
- **`ON_ERROR_STOP=0`** — the psql flag used by the db-seed entrypoint; lets SQL errors abort a file while the Job exits 0.
- **`registry_core_validate_attribute_values`** — a registry configuration flag that blocks saving a section when a field value is not in Master Data.
- **`awe_meta_data/`** — the AWE-specific seed directory where approval policies are created; shares a database across registries, requiring `ON CONFLICT DO NOTHING` with a `WHERE EXISTS` guard.
- **`tab_label`** — the identifier for a register UI tab in `g2p_register_ui_tabs`; must be lowercase-with-underscores and have a matching translation key.

## Cross-references

- Registry ORM models (`register_domain/models/<x>.py`)
- Section seed SQL (`meta_data/register-metadata/g2p_register_sections.sql`)
- Reporting views SQL (`docker/db-seed/reporting_views.sql`)
- `g2p_register_hierarchical_service.py` — provides `_to_snake_case()`
- Master Data Service (MDS) — source of geography P-codes and dataset/attribute codelists
- Consent Management / data scopes catalogue — `meta_data/data-scopes/`
- AWE (Approval Workflow Engine) integration — `meta_data/awe-integration/` and `awe_meta_data/`
- openg2p-data repository — country packs with codelists and domain lists
- G2PRegisterDefinition concept page (linked internally as `concepts/registry-and-register-metadata/g2pregisterdefinition.md`)
- Data scopes design page (linked as `design/data-scopes.md`)
- `test/test_metadata_consistency.py` — the recommended CI test file for the check suite

## Notes for synthesis

- This page is unusually precise and actionable for a documentation source; all claims are directly checkable against the repository. Confidence is high for every contract listed.
- The warning about `translation/domain.json` being read by nothing is a known dead-code trap — worth surfacing in entity or concept pages covering registry localisation.
- The `ON_ERROR_STOP=0` behaviour (§6) and its upgrade-idempotency implications should be reflected in any entity page covering the registry deployment or db-seed process.
- The distinction between AWE's shared-database seed pattern and the per-registry seed pattern (§6 sidebar) is an architectural nuance not obvious from code alone — worth capturing in a comparison or concept page for AWE integration.
- The check suite table at the end is the most synthesis-ready artefact on the page; an entity page for registry development tooling or the developer zone could point directly at it as the canonical pre-ship checklist.

## Links in the source

- [openg2p-data](https://github.com/openg2p/openg2p-data)
