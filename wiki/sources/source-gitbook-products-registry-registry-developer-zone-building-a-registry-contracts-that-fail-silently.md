---
title: Contracts That Fail Silently — Registry Developer Zone
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-contracts-that-fail-silently
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/contracts-that-fail-silently.md
related: []
tags:
  - registry
  - developer
  - metadata
  - templates
  - ingestion
  - debugging
  - ci
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 484b6b8286600147ac8523a1fea37d28e16d88b7524746eb2bd186a1cc072431
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/contracts-that-fail-silently
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/contracts-that-fail-silently.md` in the OpenG2P documentation repository.

## Summary

This page catalogs eleven categories of silent contract failure that arise when building a registry on the OpenG2P platform — situations where names must match across files that never import one another (ORM models, seed SQL, Jinja templates, Helm values) and where mismatches produce no exception, no HTTP error, and no failed deploy. For each contract the page states the symptom of breakage (blank fields, empty arrays, unfindable records, perpetually-pending change requests) and an automated check that can catch the failure by reading the repository alone, before any cluster or database is involved. The page also documents a companion check suite (`test/test_metadata_consistency.py`) whose fourteen rules cover the full set of identified contracts and can run in under a second on every CI push.

## Key claims

- A field name is a four-way contract: it must agree across the SQLAlchemy model, the section seed SQL (`widget-data-path` / `column-key`), the Jinja template, and the reporting views SQL; mismatch produces a permanently blank widget with no error.
- Child register rows are attached to outbound template records under the key `snake_case(register_mnemonic)` produced by `_to_snake_case()` in `g2p_register_hierarchical_service.py`; it does not singularise or pluralise.
- Inbound template keys for non-master sections must be `section_mnemonic` values from `g2p_register_sections`, not table names, register mnemonics, or field group names; a wrong key is silently dropped, leaving detail tables empty on ingest.
- Outbound template top-level keys are the consent scope vocabulary; renaming one silently revokes partner access for every consented partner without any error.
- `registry.sanity.dataScopes` and `registry.sanity.deniedScopes` must be **comma-separated strings**, not YAML lists; a YAML list renders as Go map syntax in the env var and the sanity suite tests the wrong registry.
- `G2PRegister.__declare_last__` ORM listeners that rebuild `search_text` and `record_name` fire only for ORM writes; raw SQL loaders must build `search_text` themselves or records become unfindable.
- The db-seed entrypoint runs each SQL file with `ON_ERROR_STOP=0`, so a duplicate-key error silently aborts the rest of that file while the Job exits `0`; seed `INSERT` statements without `ON CONFLICT` are therefore dangerous.
- Geography must be resolved to ids by walking `g2p_geo_level_values` parent links; the `@validates` hook that builds `geo_code_hierarchy_json` is ORM-only and does not fire for raw SQL; unresolved geography causes empty maps and geo charts.
- The demography CSV is not uniformly JSON in its JSON columns (`phone_numbers` holds a serialised list of objects, `emails` holds a bare address); a generic `json.loads` over both raises and aborts the whole load.
- Code list values and Python enum values must agree exactly; a value in the code list but not the enum causes a silent save refusal, and a value in the enum but not the code list makes the option unreachable from the UI.
- `translation/domain.json` is read by nothing at runtime; translations reach the database only as a JSON literal inside the registry languages seed SQL, and editing `domain.json` alone has no effect.
- The AWE policy key binding is matched as a plain string across two separate databases; a mismatch causes change requests to sit pending forever with no diagnostic.
- `g2p_completion_score_computation_queue` is keyed per (record, section), not per record; writing one row per record leaves all but one section uncomputed.
- `g2p_register_scores.triggered_by_cr_id` is NOT NULL but not a foreign key; a marker string such as `'seed'` is acceptable.
- The image column on register tables is `record_image_document_id`; older seeded UI JSON may say `record_image_storage_id`, which binds to nothing.
- Reading target table columns from `information_schema` at runtime and wrapping optional inserts in a `SAVEPOINT` are recommended habits to make this class of problem self-limiting.

## Terminology introduced

- **Four-way contract** — the requirement that a field name agree across ORM model, section seed SQL, Jinja template, and reporting views SQL simultaneously.
- **`widget-data-path`** — the seed SQL key whose last segment names the column a widget is bound to.
- **`column-key`** — the seed SQL key naming the column for a section field.
- **`section_mnemonic`** — the identifier used as the top-level key in an inbound template for non-master-register sections; distinct from the table name and register mnemonic.
- **`_to_snake_case()`** — the platform function in `g2p_register_hierarchical_service.py` that derives child register keys for outbound templates.
- **Consent scope** — a top-level key in the outbound DCI template that defines what data a consented partner may receive; the scope vocabulary is therefore the set of top-level template keys.
- **`registry.sanity.farmerRegisterId`** — the Helm values key for the register id used by the sanity suite; the name is a historical artefact from the first registry the harness was written against.
- **`search_text`** — a computed column rebuilt by ORM listeners; not populated by raw SQL inserts.
- **`geo_code_hierarchy_json`** — a JSONB column holding the resolved geography hierarchy, positionally unpacked by reporting views into `geo_1..geo_5`.
- **P-codes** — the identifier scheme used by country packs in Master Data for geography entries.
- **`awe_meta_data/`** — the seed directory for AWE-side metadata; requires `ON CONFLICT DO NOTHING` plus a `WHERE EXISTS` filter because AWE's database is shared across registries.
- **`test/test_metadata_consistency.py`** — the recommended CI check suite that validates repository coherence without a cluster or database.
- **`ON_ERROR_STOP=0`** — the `psql` flag used by the db-seed entrypoint, which allows a file to partially fail silently.

## Cross-references

- Social Registry / OpenG2P Registry platform (the host platform for all described contracts)
- `g2p_register_hierarchical_service.py` (contains `_to_snake_case()`)
- `G2PRegister.__declare_last__` (ORM event hook for `search_text` and `record_name`)
- `G2PGeo` (ORM event hook for `geo_code_hierarchy_json`)
- `g2p_register_sections` (table whose `section_mnemonic` column drives inbound template keying)
- `g2p_attribute_values` (code list table backing dropdown widgets)
- Master Data service (source of geography names and P-code ids)
- AWE (Approval Workflow Engine) — policy key contract across two databases
- DCI (Digital Convergence Initiative) sync-search protocol — outbound template envelope format
- Keycloak — referenced as a dependency for the sanity suite (not for the check suite)
- `meta_data/register-metadata/g2p_register_sections.sql` (section seed SQL)
- `meta_data/registry-configurations/g2p_registry_languages.sql` (translation seed SQL)
- `meta_data/awe-integration/` (AWE policy key binding files)
- `docker/db-seed/reporting_views.sql` (reporting view SQL referencing columns)
- `G2PRegisterDefinition` concept page (referenced for `register_purpose` enum values)

## Notes for synthesis

- The warning that `translation/domain.json` is read by nothing is a known dead-code trap; entity pages for the registry should flag this file as non-functional to prevent future developers from editing it in isolation.
- The `farmerRegisterId` naming is an explicit historical artefact acknowledged in the source; the entity page for the sanity suite or registry Helm chart should surface this to prevent confusion.
- The four-way field-name contract (§1) and inbound template section-mnemonic rule (§3) are the two contracts the source identifies as most expensive to debug; synthesis passes for registry concepts should treat these as primary failure modes.
- The `ON_ERROR_STOP=0` behaviour (§7) means any entity or playbook page about registry deployment must warn that seed SQL failures are silent; this contradicts an assumption that a Job exit `0` means success.
- The demography CSV JSON inconsistency (within §8) is a data-quality trap outside the registry codebase itself; it is worth flagging in any concept page about data seeding or demography import.
- The source does not name which specific registries or country deployments these contracts have bitten; the synthesis pass cannot infer affected deployments from this source alone.
