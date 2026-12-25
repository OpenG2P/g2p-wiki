---
title: Livestock Registry README
type: source
slug: source-gitbook-products-registry-livestock-registry-readme
sources:
  - gitbook/products/registry/livestock-registry/README.md
related: []
tags:
  - livestock-registry
  - agristack
  - activity-register
  - entity-register
  - dci
  - consent
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: dd84b1f8a5bb8fa449e37e8dd2567d8fc19901c48a525cdb633bbe7920589ce1
source_urls:
  - 'https://docs.openg2p.org/products/registry/livestock-registry'
---
## Origin

GitBook documentation page at `gitbook/products/registry/livestock-registry/README.md`, sourced from the OpenG2P documentation repo; describes the Livestock Registry product built on the OpenG2P Registry Platform (source repo: [`github.com/OpenG2P/live-stock-registry`](https://github.com/OpenG2P/live-stock-registry)).

## Summary

The OpenG2P Livestock Registry is a reference registry for livestock departments, tracking animals and their owners, veterinarians, and animal life events (births, vaccinations, treatments, sales, deaths). It is built as a thin extension of the OpenG2P Registry Platform, combining two entity registers (Animal, Veterinarian) and one activity register (LivestockEvent). All changes to animal or vet records are managed through change requests approved in AWE; events are append-only and may be superseded or voided but never edited. The registry shares data over DCI with partner consent, exposing six configurable data scopes. It integrates with the Farmer Registry (owner linkage via Farmer ID) and feeds the OpenAgriStack Exchange loan-profile use case.

## Key claims

- The Livestock Registry is built on the OpenG2P Registry Platform as a "thin extension," like other OpenAgriStack registries.
- It contains three registers: **Animal** (entity), **Veterinarian** (entity), and **LivestockEvent** (activity register).
- Animal ID is a generated 10-digit identifier (pool `animal`); Vet ID is an 8-digit identifier (pool `veterinarian`); neither has a prefix by default.
- An ear tag number is a separate, editable field distinct from the system-generated Animal ID.
- Every change to an animal or vet record is a **change request** approved in AWE; there is no direct edit path.
- LivestockEvent is an append-only activity register; events are **superseded** or **voided** (with a reason) rather than edited, and originals are retained for audit.
- Five event types exist: Born, Vaccinated, Treated, Sold, Died/Slaughtered — each with defined participants, fields, and occurrence constraints.
- Born and Died events may occur only once per animal; other event types may repeat but not twice on the same day for the same type.
- An event never creates or changes an animal record; the animal must be registered first (entity-first principle).
- Each animal's **current state** is derived from its events via the context's projection, tracking status (active/sold/died), vaccination history, treatment withdrawal periods, and death.
- Vaccinations and treatments are subject to supervisor **verification**; births, sales, and deaths are not.
- The owner is authoritative on the Animal record and is represented by the Farmer Registry's Farmer ID plus the owner's national ID; the Farmer ID is validated by format only, never looked up.
- Data is shared over **DCI search with consent**, with consent data controller ID `livestock-registry`; six named data scopes are offered.
- The Veterinarian register is NOT shared over DCI.
- The registry integrates with the OpenAgriStack Exchange `loan-profile` use case (from version 1.1.0), which reads animal data by owner's Farmer ID.
- Four reporting database views are provided (`lsr_rpt_animal`, `lsr_rpt_animals_by_area`, `lsr_rpt_event`, `lsr_rpt_vaccination_coverage`) plus three sample Superset dashboards.
- Packaging: five Docker images (`staff-api`, `partner-api`, `celery`, `db-seed`, `staff-ui`), each a `FROM` of the matching platform image plus the extension, plus the `openg2p-livestock-registry` Helm chart as a values overlay of the platform chart.
- The [`livestock_definitions.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/livestock_definitions.py) script defines registers, forms, search, deduplication, and event types in one file; [`build_seed_sql.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/build_seed_sql.py) generates seed SQL from it; CI verifies they match.
- The shipped AWE approval policies are sample data, loaded only with Load Sample Data; countries configure their own.
- There is a known gap: the Farmer Registry still has its own livestock section (herd-level summary), which should be reduced or removed when the Livestock Registry is installed, but this has not been done yet.
- Basic farmer details (location, household size) for filtering animals would require a mirror of Farmer Registry data (Registry Data Sync); this is not yet built.

## Terminology introduced

- **Animal ID** — system-generated 10-digit unique identifier for each registered animal; read-only after generation.
- **Vet ID** — system-generated 8-digit unique identifier for each veterinarian/animal health worker.
- **LivestockEvent** — the activity register holding all animal life events; context/subject is the Animal record.
- **Current state** — derived projection on each animal computed from its event history; tracks status, vaccination, treatment, sale, death.
- **Supersede** — correction mechanism for events: a new event replaces the wrong one while the original is retained for audit.
- **Void** — correction for events that did not happen; original retained for audit.
- **Entity-first principle** — an event never creates or changes an entity record; the entity must be registered first.
- **consent data controller** — the identifier (`livestock-registry`) used in DCI consent to scope access to this registry's data.
- **Data scopes** — named consent-gated data sharing units (e.g., `livestock-registry.animals`, `livestock-registry.owner_reference`).
- **LIVESTOCK_TYPE, LIVESTOCK_BREED, LIVESTOCK_SEX, LIVESTOCK_ACQUISITION, LIVESTOCK_VACCINE, LIVESTOCK_DISEASE, LIVESTOCK_TREATMENT, LIVESTOCK_BUYER_TYPE, LIVESTOCK_DEATH_CAUSE, LIVESTOCK_VET_CADRE, LIVESTOCK_VET_EMPLOYER** — Master Data list codes used for coded fields throughout the registry.
- **AWE** — the platform's Approval Workflow Engine; all entity change requests are approved here.
- **DCI** — Data and Credential Interoperability protocol used for consent-based data sharing with partners.

## Cross-references

- OpenG2P Registry Platform (the base platform this registry extends)
- OpenAgriStack (the broader agricultural registry ecosystem this belongs to)
- Farmer Registry (owner linkage via Farmer ID; has overlapping herd-level data)
- Crop Sown Registry (uses same Farmer ID cross-registry pattern)
- Agents Registry (animal health workers may overlap with extension agents)
- OpenAgriStack Exchange / loan-profile use case (consumes animal data from version 1.1.0)
- AWE (Approval Workflow Engine) — used for all change request approvals
- DCI (Data and Credential Interoperability) — data sharing protocol
- PBMS (Payments and Benefits Management System) — referenced for event-triggered certificate/payment approvals
- Activity Register feature and design pages (platform-level documentation)
- Deduplication feature (platform-level)
- Version History feature (platform-level)
- Change Management and Approval Workflow feature (platform-level)
- Data Scopes design page (platform-level)
- Verification and Correction proposal (platform-level, not yet built)
- Registry Data Sync roadmap item (not yet built)
- Superset / Insights (reporting and analytics)
- Keycloak (IAM for role/permission management)
- Composite (OpenAgriStack service that orchestrates multi-registry queries)

## Notes for synthesis

- There is an acknowledged **data quality gap**: the Farmer Registry has its own herd-level livestock section that should be deprecated when the Livestock Registry is installed, but the cleanup has not been implemented. Any entity page for the Farmer Registry or Livestock Registry should note this dual-source issue.
- The "entity-first" design principle (events never create/change entity records) is a core architectural decision that should be surfaced in any concept page about activity registers.
- The distinction between **supersede** and **void** as immutable-log correction mechanisms is worth capturing in a concept page on activity register corrections.
- The scope of DCI sharing deliberately excludes the Veterinarian register and section-level fields (personal details, documents) — this is an intentional privacy boundary worth noting in any DCI/consent concept page.
- The [`livestock_definitions.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/livestock_definitions.py) → [`build_seed_sql.py`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/build_seed_sql.py) → CI check pattern for maintaining register definitions as code is a packaging pattern that may be shared with other registries and worth capturing in a comparison or concept page.
- The loan-profile integration has a minimum version requirement (1.1.0) that synthesis passes on the Exchange entity page should capture.
- Verification by trusted source (authenticated vet system) is referenced as a future feature under the Verification and Correction proposal — mark as not yet built in any entity page.

## Links in the source

- [meta_data/data-scopes/10_livestock.json](https://github.com/OpenG2P/live-stock-registry/blob/develop/livestock-extension/src/openg2p_registry_livestock_extension/meta_data/data-scopes/10_livestock.json)
- [files/lsr-dashboards.zip](https://github.com/OpenG2P/live-stock-registry/blob/develop/helm/openg2p-livestock-registry/files/lsr-dashboards.zip)
- [scripts/build_dashboards.py](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/build_dashboards.py)
