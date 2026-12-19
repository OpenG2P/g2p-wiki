---
title: Agents Registry — Customisation
type: source
slug: source-gitbook-products-registry-agents-registry-customisation
sources:
  - gitbook/products/registry/agents-registry/customisation.md
related: []
tags:
  - agents-registry
  - customisation
  - country-pack
  - master-data
  - forms
  - approvals
  - training
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 7a59319b47456df5a5b997c8056e77a780a8949c3a7918f0f3f8d1c1b32d0c79
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/agents-registry/customisation
---
## Origin

GitBook page at `gitbook/products/registry/agents-registry/customisation.md`, part of the Agents Registry product documentation, using Ethiopia as the reference implementation example.

## Summary

The Agents Registry ships as a country-neutral template; every country-specific assumption is introduced through one of six ordered customisation layers, from Helm install settings down to domain code changes. Master Data holds all coded lists (AGENT_* lists in the agriculture domain of a country pack), keeping the registry itself free of enumerated values. The Agent ID is generated asynchronously by a Celery worker after the final approval stage, never at form submission. Forms, fields, sections, search columns, and the duplicate check are all defined in `scripts/agents_definitions.py` and compiled to seed SQL. Approval policies are configured in AWE under two fixed policy keys; sample data ships demo approvers only, not production ones. Ethiopia's implementation (ETH pack) is the reference country pack; a fictitious Kamuntu pack (XKM) carries the generic labels for comparison.

## Key claims

- Customisation follows a strict six-layer hierarchy: (1) Helm install settings, (2) Master Data / country pack, (3) `agents_definitions.py` + seed SQL, (4) other seed metadata SQL, (5) training register JSON config, (6) domain Python code — a country changes only the shallowest layer that can carry the needed change.
- The registry keeps no lists internally; every coded field is validated live against Master Data. Lists live in the `AGENT_*` collections under the `agriculture` domain of the country pack (`openg2p-data/packs/<country>/domains/agriculture`), loaded at install time via the **Dataset Themes** `agriculture` setting.
- Codes within lists must never be renamed across packs; only labels may differ between countries. CI enforces that every list and code the registry uses exists in every pack with identical codes.
- Exactly one code is referenced directly in application code: `AGST_ACTIVE` (the status that requires no status date).
- The Agent ID is not assigned when the form opens or is submitted; a Celery worker fetches it from the ID generator service after the final approval stage completes.
- All form structure (sections, tabs, intake form, search columns, filters, duplicate check) is authored in `scripts/agents_definitions.py`; running `build_seed_sql.py` regenerates the seed SQL that must be committed alongside.
- Adding a new field to a form also requires a column on `register_domain/models/agent.py`; the registry applies missing columns to existing installs on startup.
- Approvals use AWE under two fixed policy keys: `registry.intake_form.agent` (new registrations) and `registry.change_request.agent` (changes). Shipped policies are sample data only (demo approvers `alex.carter` and `nina.patel`), loaded only when **Load Sample Data** is enabled.
- Existing external agent systems are onboarded via the Partner API's `ingest_data` endpoint with an ingestion mapping; sending changes back (outgestion) is not yet implemented.
- Only Gregorian calendar dates are supported; country-specific calendars (e.g., Ethiopian) are not configurable in the Agents Registry.
- The register mnemonics `Agent`, `AgentTraining`, `AgentSpecialization`, and `AgentQualification`, and their IDs in `agents_definitions.py`, must never be changed; models, ID pool, and approval bindings all depend on them.
- The registry ships its own **Agents Registry Theme** (teal `#3FA7A0` / deep teal `#0B5563`); theme changes survive upgrades because the seed inserts the theme only when absent and sets the registry's theme only on first install.

## Terminology introduced

- **Country pack** — a package under `openg2p-data/packs/<country>/` containing domain-specific Master Data lists, geography, and seeding data for one country's deployment.
- **ETH pack** — Ethiopia's country pack; the reference implementation shipped with the Agents Registry.
- **Kamuntu pack (XKM)** — a fictitious country pack carrying generic English labels, used as a neutral reference.
- **AGENT_* lists** — the set of Master Data coded lists used by the Agents Registry (e.g., `AGENT_POSITION`, `AGENT_SPECIALIZATION`, `AGENT_SERVICE_STATUS`).
- **Dataset Themes** — an install-time configuration that selects which domain's Master Data to load (e.g., `agriculture`).
- **agents_definitions.py** — the central source-of-truth file for all form structure, field definitions, and activity types in the Agents Registry; compiled to seed SQL via `build_seed_sql.py`.
- **db-seed image** — a Docker image carrying the compiled seed SQL; rebuilt whenever definitions or metadata change.
- **AWE** — the approval workflow engine; policy keys `registry.intake_form.agent` and `registry.change_request.agent` gate Agents Registry workflows.
- **outgestion** — the reverse flow of sending registry change events back to an external authoritative system; described as not yet built for the Agents Registry.
- **Activity types** — configurable training record categories defined in `ACTIVITY_TYPES` within `agents_definitions.py`.
- **Agents Registry Theme** — the custom UI theme shipped with the registry (teal palette, dashboard illustration of extension agents).
- **registry mnemonic** — the string identifier (e.g., `Agent`, `AgentTraining`) that identifies a register type across models, ID pools, and approval bindings; must not be changed post-install.

## Cross-references

- Agents Registry (the OpenG2P module being configured)
- Master Data service (holds all coded lists consumed by the registry)
- OpenG2P country pack / openg2p-data repository (source of AGENT_* lists and geography)
- AWE (Approval Workflow Engine, manages registration and change-request approval policies)
- Partner Management and Partner API (used to ingest external agent records)
- ID Generator service (Celery-backed; assigns functional Agent IDs post-approval)
- Crop Sown Registry (mentioned as the module that offers Ethiopian calendar support — a contrast to Agents Registry, which does not)
- commons-services (must be installed with Dataset Themes `agriculture` to load AGENT_* lists)
- Keycloak (provides the shared `staff` realm login page; not customised per registry)
- OpenG2P registry platform / registry-core (the base platform the agents-extension builds on)

## Notes for synthesis

- The six-layer customisation hierarchy is architecturally significant for the Agents Registry entity page — it explains why the registry itself is country-neutral and where country variation actually lives.
- The country pack concept (openg2p-data) is referenced heavily across Agents Registry documentation; it warrants its own entity page to describe its structure and relationship to the registry family.
- AWE is referenced as a dependency but never explained in this document; its architecture and policy model should be captured in a separate entity page if one does not already exist.
- Outgestion being "not built" is an explicit gap worth flagging in the entity page for Agents Registry and potentially in the research queue.
- The lock between register mnemonics and models/ID pools/approval bindings is a sharp constraint for deployers that should surface in any playbook covering Agents Registry customisation.
