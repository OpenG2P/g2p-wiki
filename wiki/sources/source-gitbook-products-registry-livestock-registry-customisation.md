---
title: Livestock Registry — Customisation
type: source
slug: source-gitbook-products-registry-livestock-registry-customisation
sources:
  - gitbook/products/registry/livestock-registry/customisation.md
related: []
tags:
  - livestock-registry
  - customisation
  - country-pack
  - master-data
  - forms
  - approvals
  - dci
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 3921dd9e29cb9c1ac24fe9363c44473a43014e001d6f45aee3228e8a2dbadaa7
source_urls:
  - 'https://docs.openg2p.org/products/registry/livestock-registry/customisation'
---
## Origin

GitBook documentation page at `gitbook/products/registry/livestock-registry/customisation.md`, part of the OpenG2P Livestock Registry product documentation. Source repository: `https://github.com/OpenG2P/live-stock-registry`.

## Summary

The Livestock Registry ships as a country-agnostic product; all country-specific configuration is applied through a layered customisation model with six layers ranging from Helm install settings down to domain Python code. No coded field stores lists internally — every drop-down is validated live against Master Data via agriculture-domain country packs. Ethiopia's ETH country pack is the reference implementation shipped alongside a fictitious Kamuntu (XKM) pack. The page specifies exactly where each class of change is made: lists in Master Data packs, geography at any level via the Master Data widget, ID lengths and prefixes via Helm and code respectively, forms and fields via [`scripts/livestock_definitions.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/livestock_definitions.py) and model columns, approvals via AWE policy keys, sharing via data-scope JSON and Helm DCI env vars. Generated artefacts (seed SQL, dashboard bundles) must be regenerated from their source scripts and must never be edited by hand.

## Key claims

- The registry has six customisation layers; a country should make each change at the shallowest layer that can carry it.
- All coded fields are validated live against Master Data (agriculture domain); the registry holds no internal lists.
- Country packs share identical codes but localise labels; renaming codes is explicitly forbidden because sample data and reports depend on them.
- Animal IDs default to 10 digits; Veterinarian IDs default to 8 digits; lengths are set via Helm values; prefixes require a code change in [`g2p_id_generator_service.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/livestock-extension/src/openg2p_registry_livestock_extension/register_domain/id_generator/g2p_id_generator_service.py).
- IDs are generated post-approval by a Celery worker, not entered manually; existing physical identifiers (ear tags, RFID) are stored in a separate ear tag field.
- Forms, search columns, filters, duplicate checks, event types, and indicators are defined in [`scripts/livestock_definitions.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/livestock_definitions.py); the seed SQL is regenerated with [`build_seed_sql.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/build_seed_sql.py).
- Adding a new field requires both a [`livestock_definitions.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/livestock_definitions.py) change and a new column in the domain model; the registry auto-adds missing columns on startup.
- Approval policies are configured in AWE under four named policy keys (`registry.intake_form.animal`, `registry.change_request.animal`, `registry.intake_form.veterinarian`, `registry.change_request.veterinarian`); shipped policies are sample data only and require replacement in production.
- Event verification is on by default for vaccinations and treatments and off for births, sales, and deaths.
- DCI sharing is controlled by three Helm env vars (`REGISTRY_PARTNER_API_DCI_ID_TYPE_COLUMNS`, `REGISTRY_PARTNER_API_DCI_ALLOWED_SEARCH_FIELDS`, `REGISTRY_PARTNER_API_DCI_CONSENT_SUBJECT_FIELDS`) and by data-scope JSON files; scope IDs must never be renamed.
- The dashboard bundle is built deterministically from [`scripts/build_dashboards.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/build_dashboards.py) against live reporting-view schemas; it must be rebuilt when views change and imported via a Helm upgrade.
- The registry ships a named theme (Livestock Registry Theme) with a specific colour palette; the seed inserts it only when absent and sets it on first install only, so administrator customisations survive upgrades.
- Dates are stored in the Gregorian calendar only; no country-calendar configuration is provided.
- Register mnemonics (`Animal`, `Veterinarian`, `LivestockEvent`) must never be changed because models, ID pools, approval bindings, and data scopes depend on them.

## Terminology introduced

- **Country pack** — a versioned bundle under `openg2p-data/packs/<country>/` that supplies coded lists, geography, and other Master Data for a specific country.
- **ETH pack** — Ethiopia's official country pack, used as the reference implementation in the Livestock Registry.
- **XKM pack** — fictitious Kamuntu country pack used as a generic baseline in tests.
- **Agriculture domain** — the Master Data domain group (`Dataset Themes: agriculture`) that contains all livestock-specific coded lists.
- **AWE** — the approval workflow engine; policy keys under `registry.*` control livestock registration and change-request approval stages.
- **Data scope** — a named JSON configuration that defines which fields are exposed to external partners; scope IDs are immutable after first use.
- **[`livestock_definitions.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/livestock_definitions.py)** — the canonical Python file defining all form sections, tabs, search columns, duplicate checks, and event types; the source of truth for seed SQL generation.
- **[`build_seed_sql.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/build_seed_sql.py)** — the script that regenerates seed SQL from [`livestock_definitions.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/livestock_definitions.py); also runs as the CI check (`--check` flag).
- **Register mnemonic** — the internal identifier for each register (e.g., `Animal`, `Veterinarian`, `LivestockEvent`); used in model bindings, ID pools, approval keys, and data scopes.
- **`SHARED_COLUMN_LABELS`** — a dictionary in [`livestock_definitions.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/livestock_definitions.py) that provides single labels for fields shared between the Animal and Veterinarian registers; build fails if a new shared field is missing an entry.

## Cross-references

- Livestock Registry (product entity, `github.com/OpenG2P/live-stock-registry`)
- Master Data / commons-services (the service serving agriculture-domain coded lists)
- openg2p-data repository (`github.com/OpenG2P/openg2p-data`) — source of country packs
- Farmer Registry — shares `LIVESTOCK_TYPE` and `LIVESTOCK_BREED` list codes with the Livestock Registry
- AWE (Approval Workflow Engine) — policy-based approval of registrations and change requests
- Functional ID generation (design doc referenced at `../registry/design/functional-id-generation.md`)
- DCI sync-search protocol — governs the partner API's search interface
- Partner Management — used to onboard external vet or identification systems as partners
- Keycloak — provides the shared `staff` realm login page across all registries in a namespace
- Superset — the dashboard viewer that imports the dashboard bundle via Helm upgrade
- Crop Sown Registry — mentioned as an example offering Ethiopian-calendar input (not available in Livestock Registry)
- UI Extendability design doc (`../registry/design/ui-engineering-design/ui-extendability.md`)
- Data scopes design doc (`../registry/design/data-scopes.md`)
- Country data and seeding deployment doc (`../registry/deployment/country-data-and-seeding.md`)

## Notes for synthesis

- The six-layer model is a useful abstraction for the entity page but is specific to this registry's deployment pattern; a future cross-registry comparison page could check whether other OpenG2P registries follow the same layering.
- The statement that the registry "auto-adds missing columns on startup" for new fields is a significant runtime behaviour claim with no link to the underlying migration mechanism; synthesis should verify against the domain model code.
- The shipped approval policies use demo accounts (`alex.carter`, `nina.patel`) loaded only under "Load Sample Data" — this is a production-readiness risk worth calling out in any deployment playbook.
- Dashboard bundle determinism claim ("same script and views give the same file") may be sensitive to Postgres column ordering or Python dict ordering; worth flagging as a low-confidence operational detail.
- The page does not address multi-tenancy or namespace isolation in the context of customisation — unclear whether a single deployment can carry multiple country packs simultaneously.
- Calendar limitation (Gregorian only) is stated without an architectural reason; the contrast with the Crop Sown Registry offering Ethiopian-calendar support suggests a deliberate deferral rather than a fundamental constraint.

## Links in the source

- [meta_data/activity-config/LivestockEvent.json](https://github.com/OpenG2P/live-stock-registry/blob/develop/livestock-extension/src/openg2p_registry_livestock_extension/meta_data/activity-config/LivestockEvent.json)
- [repository](https://github.com/OpenG2P/live-stock-registry)
- [openg2p-data, packs/<country>/domains/agriculture](https://github.com/OpenG2P/openg2p-data/tree/develop/packs/ETH/domains/agriculture)
- [meta_data/data-scopes/10_livestock.json](https://github.com/OpenG2P/live-stock-registry/blob/develop/livestock-extension/src/openg2p_registry_livestock_extension/meta_data/data-scopes/10_livestock.json)
- [templates/animal_to_dci.json.j2](https://github.com/OpenG2P/live-stock-registry/blob/develop/livestock-extension/src/openg2p_registry_livestock_extension/templates/animal_to_dci.json.j2)
- [templates/livestock_event_to_dci.json.j2](https://github.com/OpenG2P/live-stock-registry/blob/develop/livestock-extension/src/openg2p_registry_livestock_extension/templates/livestock_event_to_dci.json.j2)
- [meta_data/activity-config/templates/livestock_dci_state.json.j2](https://github.com/OpenG2P/live-stock-registry/blob/develop/livestock-extension/src/openg2p_registry_livestock_extension/meta_data/activity-config/templates/livestock_dci_state.json.j2)
- [assets/dashboard_image.svg](https://github.com/OpenG2P/live-stock-registry/blob/develop/assets/dashboard_image.svg)
- [helm/openg2p-livestock-registry/files/lsr-dashboards.zip](https://github.com/OpenG2P/live-stock-registry/blob/develop/helm/openg2p-livestock-registry/files/lsr-dashboards.zip)
- [test/integration/test_dashboards.py](https://github.com/OpenG2P/live-stock-registry/blob/develop/test/integration/test_dashboards.py)
- [openg2p-data](https://github.com/OpenG2P/openg2p-data)
