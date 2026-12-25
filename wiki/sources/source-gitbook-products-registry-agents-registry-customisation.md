---
title: 'Agents Registry: Customisation'
type: source
slug: source-gitbook-products-registry-agents-registry-customisation
sources:
  - gitbook/products/registry/agents-registry/customisation.md
related: []
tags:
  - agents-registry
  - customisation
  - master-data
  - country-pack
  - ethiopia
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: af3068a1c6d40b9315fb672c95ea9874ecafdf14748769bc2be47c4cf96b6678
source_urls:
  - 'https://docs.openg2p.org/products/registry/agents-registry/customisation'
---
## Origin

GitBook documentation page at `gitbook/products/registry/agents-registry/customisation.md`, part of the OpenG2P Agents Registry product documentation. Ethiopia is used as the primary country example.

## Summary

The Agents Registry ships with no country-specific assumptions and is customised through six layered mechanisms — from Helm install settings down to domain code changes. Country-specific coded lists (positions, specialisations, qualifications, training topics, etc.) are stored entirely in Master Data country packs under the `AGENT_*` namespace in the `agriculture` domain; the registry reads them live and never stores its own list copies. Forms, sections, search columns, and duplicate-check logic are defined in a single Python definitions file ([`scripts/agents_definitions.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/agents_definitions.py)) from which seed SQL is regenerated. Approvals are configured in AWE under two policy keys; the shipped policies are sample data only. The Agent ID is generated post-approval by a Celery worker and never typed; its length is a Helm value and any prefix requires a code change. Existing external agent systems are onboarded via the partner API's `ingest_data` endpoint with a field mapping.

## Key claims

- Customisation is layered across six levels: Helm values → Master Data → [`agents_definitions.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/agents_definitions.py) → other seed SQL (`meta_data/`) → [`AgentTraining.json`](https://github.com/OpenG2P/agents-registry/blob/develop/agents-extension/src/openg2p_registry_agents_extension/meta_data/activity-config/AgentTraining.json) → Python domain code.
- All coded fields are checked against Master Data live; the registry holds no internal lists.
- Country-specific lists are in `openg2p-data` under `packs/<country>/domains/agriculture`, loaded when commons-services is installed with the `agriculture` Dataset Theme.
- Codes must not be renamed across packs (labels may differ); the CI build verifies every code is present in every pack with identical codes.
- `AGST_ACTIVE` is the one code referenced directly in domain code and must not be changed.
- Form structure (sections, tabs, intake form, search columns, filters, duplicate check) lives entirely in [`scripts/agents_definitions.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/agents_definitions.py); changes require regenerating seed SQL via [`scripts/build_seed_sql.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/build_seed_sql.py).
- A new field also requires a column on [`register_domain/models/agent.py`](https://github.com/OpenG2P/agents-registry/blob/develop/agents-extension/src/openg2p_registry_agents_extension/register_domain/models/agent.py); the registry applies missing columns on startup.
- The Agent ID is generated after the final approval stage by a Celery worker; `idLength` defaults to 8 and is set in Helm values.
- Approval policies use AWE keys `registry.intake_form.agent` and `registry.change_request.agent`; shipped policies are sample data loaded only with **Load Sample Data**.
- For Ethiopia, Development Agents are currently assigned to woreda level (not kebele) because the ETH pack has no kebele geographic level; adding kebele to the pack makes it selectable with no registry code change.
- Verifiable credentials are defined by [`meta_data/vc-views/agent_vc_view.sql`](https://github.com/OpenG2P/agents-registry/blob/develop/agents-extension/src/openg2p_registry_agents_extension/meta_data/vc-views/agent_vc_view.sql) plus a chart values field (`registry.agentPortalApi.vcDefinitions`).
- The Agents Registry ships its own **Agents Registry Theme** (teal, `#3FA7A0`); the seed inserts it only when missing and sets it only on first install, preserving admin overrides across upgrades.
- Translations for column headers, tab labels, and section titles are generated into `g2p_registry_languages_tab_labels.sql` from [`agents_definitions.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/agents_definitions.py); a single translation serves every register.
- Mnemonics (`Agent`, `AgentTraining`, `AgentSpecialization`, `AgentQualification`) and their IDs in [`agents_definitions.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/agents_definitions.py) must not be changed — models, ID pools, and approval bindings depend on them.
- An existing external agent system is ingested via `ingest_data` with a field mapping; sending changes back (outgestion) is not yet built.
- Dates are Gregorian only; no alternative calendar (e.g. Ethiopian calendar) is currently supported.

## Terminology introduced

- **Country pack** — a versioned data bundle under `openg2p-data/packs/<country>/` that supplies coded lists, geography levels, and other domain-specific Master Data for a deployment.
- **`AGENT_*` lists** — the family of Master Data lists (e.g. `AGENT_POSITION`, `AGENT_SPECIALIZATION`) that govern all coded fields in the Agents Registry.
- **Dataset Theme (`agriculture`)** — the commons-services install flag that loads the agriculture-domain lists from the country pack.
- **[`agents_definitions.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/agents_definitions.py)** — the single Python source of truth for form structure, search columns, activity types, and indicators in the Agents Registry.
- **AWE policy keys** — `registry.intake_form.agent` and `registry.change_request.agent`, the AWE configuration keys that govern registration and change-request approvals.
- **`AGST_ACTIVE`** — the one `AGENT_SERVICE_STATUS` code referenced directly in domain code; must remain stable.
- **Outgestion** — sending registry change events back to an external/legacy system; noted as not yet implemented.
- **Agents Registry Theme** — the registry's default UI theme (teal colour scheme) shipped as seed data.
- **Kamuntu (`XKM`)** — a fictitious country used as the generic-labels reference in the documentation.

## Cross-references

- Agents Registry repository (`github.com/OpenG2P/agents-registry`)
- `openg2p-data` repository, [`packs/ETH/domains/agriculture`](https://github.com/OpenG2P/openg2p-data/tree/develop/packs/ETH/domains/agriculture)
- Master Data admin UI (commons-services)
- AWE (approval workflow engine) and its admin portal
- Helm chart (`helm/openg2p-agents-registry`)
- [`scripts/agents_definitions.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/agents_definitions.py) and [`scripts/build_seed_sql.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/build_seed_sql.py)
- Partner API (`ingest_data` endpoint)
- Functional ID generation design page (`../registry/design/functional-id-generation.md`)
- Approval policies and demo staff page (`../registry/deployment/country-data-and-seeding.md`)
- Crop Sown Registry (mentioned as an example offering Ethiopian calendar support)
- Keycloak `staff` realm (shared login theme across registries in a namespace)

## Notes for synthesis

- The six-layer customisation hierarchy is a durable architectural pattern worth capturing in an entity or concept page for the Agents Registry, not just mirroring this prose.
- The separation of "codes stay constant, labels vary per country" is a cross-cutting design principle applicable to other OpenG2P registries that use Master Data coded fields.
- The claim that outgestion (sending changes back to an external system) is "not built" should be flagged in any entity page on the Agents Registry partner API surface — it may have changed in later versions.
- The kebele/woreda limitation is explicitly a data-pack gap, not a registry limitation; this is a useful distinction for implementers.
- Confidence is high: the page is specific, internally consistent, and cross-references concrete file paths and configuration keys throughout.

## Links in the source

- [repository](https://github.com/OpenG2P/agents-registry)
- [register_domain/id_generator/g2p_id_generator_service.py](https://github.com/OpenG2P/agents-registry/blob/develop/agents-extension/src/openg2p_registry_agents_extension/register_domain/id_generator/g2p_id_generator_service.py)
- [helm/openg2p-agents-registry/files/pdf-templates/agent-card.svg](https://github.com/OpenG2P/agents-registry/blob/develop/helm/openg2p-agents-registry/files/pdf-templates/agent-card.svg)
- [assets/dashboard_image.svg](https://github.com/OpenG2P/agents-registry/blob/develop/assets/dashboard_image.svg)
- [meta_data/zz-upgrades/registry_theme.sql](https://github.com/OpenG2P/agents-registry/blob/develop/agents-extension/src/openg2p_registry_agents_extension/meta_data/zz-upgrades/registry_theme.sql)
- [openg2p-data](https://github.com/OpenG2P/openg2p-data)
