---
title: Use Case Implementation — OpenG2P Registry Playbook
type: source
slug: source-gitbook-products-registry-registry-use-case-implementation
sources:
  - gitbook/products/registry/registry/use-case-implementation.md
related:
  - entity-farmer-registry
tags:
  - registry
  - playbook
  - implementation
  - advisor
  - discovery
  - requirements
  - build
  - sandbox
  - pilot
  - rollout
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: high
source_hash: c980253b5d2b43940a9852abfa0bc9abbef2f0e105a6ab06eba01d9f9ad789f8
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/use-case-implementation
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md` in the OpenG2P documentation repository; describes the five-phase implementation playbook for OpenG2P Registry, structured for machine consumption by the G2P Advisor.

## Summary

This document is the operating contract for the G2P Advisor when guiding an implementer through a full OpenG2P Registry deployment. It defines five sequential phases — Requirements Analysis, Build, Sandbox, Pilot, and Full Rollout — each sharing a common internal structure: Purpose, Enter/Exit criteria, Discovery items, Activities, References, Gap analysis, Output, and Common pitfalls. Phase 1 (Requirements Analysis) is fully elaborated with ~80 typed Discovery items organised into 18 thematic blocks, three core Activities (walk_discovery, product_feature_discovery, gap_classification), and a structured Requirements Analysis Report output. Phase 2 (Build) is fully elaborated, covering code generation from the Farmer Registry reference, Docker image production, and a Build Report. Phases 3–5 (Sandbox, Pilot, Full Rollout) have skeletal structures with entry/exit criteria and, for Phase 3, a set of production-infrastructure Discovery items about SSL, DNS, and wildcard certificates; their Activities, Gap analysis, and Output sections are marked "to be added." The Discovery item schema is explicit: every item carries Ask, Why, Required, Type, and Impact fields, with optional Affects, Follow-ups, Validation, and Examples.

## Key claims

- A typical Registry implementation proceeds through exactly five phases: Requirements, Build, Sandbox, Pilot, Full Rollout.
- Every Discovery item carries a mandatory `Impact` field with one of five values: `code`, `configuration`, `informational`, `deployment`, `migration`.
- Phase 1 has ~80 Discovery items across 18 thematic blocks; all must be recorded before the phase can close.
- Product Feature Discovery in Phase 1 is mandatory: every documented OpenG2P Registry feature must be classified as `required`, `not_required`, or `gap` before phase exit.
- The Farmer Registry (`https://github.com/OpenG2P/farmer-registry`) is the canonical reference template for Phase 2 code generation.
- Phase 2 produces Docker images tagged `<registry_mnemonic>-<service>:<version>` and pushes them to a private Docker Hub repository.
- Phase 2 generates an extension package renamed from `farmer-extension` to `<registry_mnemonic>-extension`.
- Phase Transition Protocol requires explicit implementer approval of each phase report before the advisor advances.
- Phase 3 Discovery items capture production SSL/DNS information (not needed for sandbox itself) because SSL/DNS lead times are long-pole items for Phase 5 scheduling.
- Brownfield implementations trigger a data-migration sub-track; the `existing_data` Discovery item gates this.
- Scores, Verifiable Credentials, beneficiary portal, cards/printouts, ODK integration, and offline features are all optional subsystems gated by boolean Discovery items.
- The `registry_mnemonic` must be lowercase letters and hyphens only, must not include the word "registry", and drives filenames, image names, service names, and URLs throughout.

## Terminology introduced

- **Registry mnemonic** — short identifier code (lowercase, hyphens only, no "registry") used across filenames, Docker image names, service names, and URLs for a customised registry deployment.
- **Register** — a distinct top-level entity table in the registry (e.g., Households Register, Individuals Register); each becomes an ORM model and a UI section.
- **Supporting table** — a child entity linked to a Register by foreign key, capturing multi-valued attributes (e.g., a Land table per Individual).
- **Register mnemonic** — per-Register/Table short identifier (distinct from registry mnemonic), feeding ORM class names, table names, and generated service paths.
- **Foundational ID** — a nationwide identity credential (e.g., AADHAAR, PHILSYS) that the registry can verify against via OIDC/eSignet.
- **Functional ID** — a programme- or department-issued ID generated or allocated for registrants within the registry (e.g., Household ID, Pension ID).
- **KYC periodicity** — the scheduled interval at which individuals must re-verify against the Foundational ID provider.
- **Product Feature Discovery** — the mandatory Phase 1 activity that classifies every documented OpenG2P Registry feature as required, not_required, or gap.
- **Gap classification** — the Phase 1 activity that assigns `Supported` or `Gap` (with sub-type) to every functional requirement and feature.
- **Phase Transition Protocol** — the fixed six-step process for closing any phase: inform, capture changes, obtain approval, brief next phase, confirm readiness, advance.
- **working_case** — the advisor's internal JSON accumulating all recorded Discovery answers across phases.
- **compile_until_success** — the Phase 2 activity that iteratively fixes and rebuilds generated code until all components compile cleanly.

## Cross-references

- OpenG2P Registry (the product being deployed)
- Farmer Registry (reference implementation used as Phase 2 code-generation template)
- MOSIP / eSignet (foundational ID and OIDC integration touchpoints)
- Keycloak (identity and access management for staff, agents, and beneficiaries)
- ODK (open-source enumeration framework, optional integration)
- G2P Connect (interoperability standard referenced in Phase 1)
- Docker Hub (private image registry used in Phase 2 build output)
- Celery (async worker component in the registry service stack)

## Notes for synthesis

- Phases 3 (Sandbox Activities/Gap analysis/Output), 4, and 5 are explicitly incomplete ("to be added"); the entity/playbook synthesis pass should record these sections as stubs and set confidence to `needs-review` for those phases.
- The Phase 1 Discovery item list is very long (~80 items); the playbook synthesis pass should structure these faithfully using the schema fields rather than abbreviating.
- The `Impact` field on Discovery items is a newer addition to the schema not always present in older playbook pages — it should be treated as canonical here.
- The document explicitly states it is "structured for machine consumption" and that "the advisor relies on that shape," making schema fidelity critical for any derived playbook pages.
- No Common pitfalls are recorded for any phase yet; these sections are present but empty.
