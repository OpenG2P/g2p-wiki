---
title: Livestock Registry — README
type: source
slug: source-gitbook-products-registry-livestock-registry-readme
sources:
  - gitbook/products/registry/livestock-registry/README.md
related: []
tags:
  - livestock
  - registry
  - agristack
  - activity-register
  - dci
  - consent
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 1280ff1a0ffaa0d411008292d3d1c4029f19216f61689361c9b0bea211a46bdb
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/livestock-registry'
---
## Origin

GitBook page at `products/registry/livestock-registry/README.md` in the OpenG2P documentation repo; source code at `github.com/OpenG2P/live-stock-registry`.

## Summary

The OpenG2P Livestock Registry is a reference registry for livestock departments, tracking animals and their owners, veterinarians, and append-only events (births, vaccinations, treatments, sales, deaths). It is built as a thin extension on top of the OpenG2P Registry Platform, using two entity registers (Animal, Veterinarian) and one activity register (LivestockEvent). Every change to animal or vet records goes through AWE change-request approval; events are recorded directly but vaccinations and treatments require supervisor verification. Data is shared with partners (banks, insurers, programmes) over DCI search with consent, using six named data scopes. The registry integrates with the Farmer Registry via Farmer ID (format-only, never looked up), and from version 1.1.0 feeds the Exchange's `loan-profile` composite use case.

## Key claims

- Keeps three registers: **Animal** (entity), **Veterinarian** (entity), **LivestockEvent** (activity register where the animal is the context and subject).
- Animal ID is a generated ten-digit identifier (pool `animal`); Vet ID is eight digits (pool `veterinarian`); neither has a prefix by default.
- An ear tag is a separate field from the generated Animal ID.
- Every animal or vet registration and every change (including owner change via sale) is a change request approved in AWE; events themselves do not go through AWE approval.
- Five event types: Born, Vaccinated, Treated, Sold, Died/Slaughtered — each append-only; Born and Died occur at most once per animal; the others may repeat but not twice on the same day.
- An event never creates or modifies an Animal register record; entity registration and event recording are always separate operations.
- Each animal's **current state** (status: active/sold/died; last vaccination, next dose due; last treatment and withdrawal; last sale; death) is derived from the LivestockEvent projection, not stored directly.
- Vaccinations and treatments are verified by supervisors via `activity:verify` permission; births, sales and deaths are not.
- Events can be superseded or voided (not edited); the original record is retained for audit.
- The consent data controller identifier is `livestock-registry`; six data scopes are defined (`animals`, `owner_reference`, `animal_location`, `animal_status`, `events`, `event_details`); the Veterinarian register is never shared.
- The owner field is authoritative here; the Farmer Registry also carries a per-herd livestock section, creating a known redundancy that has not yet been resolved.
- Packaged as a thin platform extension: five Docker images (`staff-api`, `partner-api`, `celery`, `db-seed`, `staff-ui`) each built `FROM` the corresponding platform image, plus the `openg2p-livestock-registry` Helm chart as a values overlay over `openg2p-registry`.
- Register definitions (registers, sections, intake forms, deduplication, event types, indicators) are generated from `scripts/livestock_definitions.py`; CI verifies the generated seed SQL matches.
- Three sample Superset dashboards (Livestock Overview, Vaccination and Animal Health, Sales and Deaths) are imported at install time.

## Terminology introduced

- **Animal ID** — generated ten-digit identifier for each animal, assigned on approved registration (pool `animal`).
- **Vet ID** — generated eight-digit identifier for each veterinarian (pool `veterinarian`).
- **LivestockEvent** — the activity register tracking all events against an animal; the animal record is both context and subject.
- **Current state** — the computed projection of an animal's status and history derived from its event records.
- **Supersede** — correction mechanism for events: a new event marks the old one superseded; both are retained.
- **Void** — invalidation mechanism for an event that did not happen; original is retained for audit.
- **livestock-registry** — the consent data controller identifier used in DCI partner searches.
- **livestock-extension** — the Python/SQL package added by the `live-stock-registry` repo on top of the platform.
- **`lsr_rpt_*`** — reporting view name prefix for Livestock Registry Superset/Insights views.
- **OpenAgriStack** — the umbrella of agriculture-domain registries (Farmer, Crop Sown, Livestock, Agents) built on the Registry Platform.

## Cross-references

- OpenG2P Registry Platform (the base platform this extends)
- Activity Register feature and design pages
- AWE (Approval Workflow Engine) — used for all animal and vet change requests
- Farmer Registry — owner linkage via Farmer ID; known data-overlap issue
- Agents Registry — Veterinarian register is independent of it
- OpenAgriStack composite registries
- DCI (Data Confinement Interface / G2P Connect) search-with-consent mechanism
- OpenG2P Exchange / Composite (`loan-profile` use case, version 1.1.0+)
- Keycloak — IAM for staff portal client roles and permissions
- Superset / Insights — reporting and dashboards
- Partner Management — scope policies for the Composite integration
- PBMS — cited as the layer where event-triggered certificate or payment approvals belong

## Notes for synthesis

- The source explicitly names a known data-redundancy gap: the Farmer Registry's per-herd livestock section overlaps with this registry's per-animal records; the documentation says this "is not done yet" and should be resolved by reducing the Farmer Registry's section. This is worth flagging in any entity page covering either registry.
- Verification by a "trusted source" (vet's authenticated system) is described as part of a Verification and Correction proposal "not built yet" — confidence on that capability should be `low` or `needs-review` in any entity page.
- The `loan-profile` composite use case integration is versioned at 1.1.0+; earlier installs lack it.
- The shipped AWE approval policies are sample data only (`Load Sample Data`); production deployments replace them entirely.
