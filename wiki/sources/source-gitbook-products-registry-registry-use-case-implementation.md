---
title: Registry Use Case Implementation — Advisor Operating Contract
type: source
slug: source-gitbook-products-registry-registry-use-case-implementation
sources:
  - gitbook/products/registry/registry/use-case-implementation.md
related: []
tags:
  - registry
  - playbook
  - advisor
  - implementation
  - discovery
  - phases
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: high
source_hash: a0322c90498e0bfb1bbcb23e4f3f8dec967926e68b1619b99683ed955a03ea06
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md`, part of the OpenG2P Registry product documentation.

## Summary

This document is the machine-readable operating contract for the OpenG2P Advisor when guiding an implementer through a Registry deployment. It defines a five-phase implementation lifecycle — Requirements, Build, Sandbox, Pilot, and Full Rollout — each with a fixed internal structure of Purpose, Enter/Exit conditions, Discovery items, Activities, References, Gap analysis, Output, and Common pitfalls. Phase 1 (Requirements Analysis) is fully specified with approximately 90 Discovery items grouped into thematic blocks covering project context, registry typology, register structure, identity, scores, registration channels, documents, workflows, agents, integrations, benefit programs, verifiable credentials, cards, notifications, greenfield/brownfield decision, infrastructure, volumetrics, and interoperability. Phase 2 (Build) is fully specified, covering code generation from the Farmer Registry reference template, Docker image production, and Helm chart generation. Phases 3, 4, and 5 have skeletal structures with Sandbox (Phase 3) containing infrastructure Discovery items for production SSL/DNS lead times; Pilot and Full Rollout phases are stubs pending future elaboration.

## Key claims

- A typical OpenG2P Registry implementation proceeds through exactly five phases: Requirements, Build, Sandbox, Pilot, and Full Rollout.
- Every phase has the same eight-element internal structure: Purpose, Enter/Exit, Discovery items, Activities, References, Gap analysis, Output, Common pitfalls.
- Discovery items have a fixed schema with required fields: Ask, Why, Required, Type, Impact; and optional fields: Affects, Follow-ups, Validation, Examples.
- The `Impact` field on each Discovery item is one of: `code`, `configuration`, `informational`, `deployment`, `migration` — indicating the downstream effect type.
- Phase 1 exit requires an explicitly approved Requirements Analysis Report; no phase may advance without explicit implementer confirmation.
- The Phase Transition Protocol is uniform across all phases: inform implementer of report readiness, capture any change requests, obtain explicit approval, describe next phase, wait for confirmation before advancing.
- Phase 2 uses the Farmer Registry (`https://github.com/OpenG2P/farmer-registry`) as the reference template for code generation.
- Phase 2 build produces Docker images tagged `<registry_mnemonic>-<service>:<version>` pushed to a private Docker Hub repository.
- Phase 2 Discovery item `registry_mnemonic` must be lowercase letters and hyphens only, with no whitespace, and must not include the word `registry`.
- Phase 3 Discovery items capture production SSL certificate and DNS lead times during the sandbox phase — not for sandbox use, but to sequence Phase 5 scheduling realistically.
- Product Feature Discovery in Phase 1 is mandatory: every documented OpenG2P Registry feature must be classified as `required`, `not_required`, or `gap` before the phase can end.
- Gap classification uses three levels: `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- The Phase 1 Requirements Analysis Report has five sections: Project context, Discovered facts, Requirements vs OpenG2P mapping, Gaps summary, Resource requirements.
- The Phase 2 Build Report has seven sections: Build identity, Schema summary, Modifications made, Compilation log summary, Review findings, Docker images published, Git commit identifiers.
- Brownfield implementations trigger a data-migration sub-track; Discovery items `existing_data_form`, `existing_registry_platform`, `existing_registry_technology`, and `existing_registry_rdbms` are conditional on `existing_data = brownfield`.
- Scores subsystem is optional and triggered by `has_scores = yes`; scores affect indexing, search, eligibility, and reporting.
- Verifiable Credential issuance and ingestion are both independently scoped features with separate Discovery items.

## Terminology introduced

- **Discovery item** — a structured fact-gathering question with a fixed schema (Ask, Why, Required, Type, Impact, and optional Affects/Follow-ups/Validation/Examples) that the advisor uses to elicit implementation requirements.
- **Impact** — the downstream effect type of a Discovery item answer: `code`, `configuration`, `informational`, `deployment`, or `migration`.
- **registry_mnemonic** — a short lowercase identifier code for the overall registry, used in filenames, image names, service names, and URLs; must not include the word `registry`.
- **register_mnemonics** — per-Register and per-supporting-table identifier codes used in ORM model class names, table names, and generated service paths; distinct from `registry_mnemonic`.
- **Phase Transition Protocol** — the uniform five-step protocol applied after every phase report: report readiness notification, change-capture loop, explicit approval, next-phase description, confirmation before advance.
- **Product Feature Discovery** — a mandatory Phase 1 activity in which every documented OpenG2P Registry feature not raised by the implementer is surfaced and classified as `required`, `not_required`, or `gap`.
- **gap_classification** — the Phase 1 activity that marks each functional requirement and feature as `Supported` or `Gap`, with Gap items further classified as `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- **Greenfield** — an implementation with no pre-existing registry data; no migration sub-track required.
- **Brownfield** — an implementation with existing registry data to import; triggers the data-migration sub-track.
- **working_case** — the advisor's internal record of all captured Discovery item answers, used across phases to drive code generation and deployment configuration.
- **Foundational ID** — a nationwide identity (e.g., AADHAAR, PHILSYS, Fayda) used for identity verification; distinct from a Functional ID issued by the implementing department.
- **Functional ID** — a programme- or department-specific identifier (e.g., Voter ID, Household ID, Pension ID) generated or allocated by the implementing department or an external department.
- **KYC periodicity** — the scheduled interval at which individuals must re-verify themselves against the Foundational ID provider.
- **Programme Register** — the feature set that tracks which benefit programs a registrant is enrolled in; scoped independently of the main Register structure.

## Cross-references

- OpenG2P Registry (the product being deployed)
- Farmer Registry (`https://github.com/OpenG2P/farmer-registry`) — used as the Phase 2 code generation reference template
- National Social Registry — cited as a worked example for a two-Register structure (Households + Individuals)
- MOSIP — referenced as an integration touchpoint for identity verification
- eSignet — referenced for OAuth/OIDC integration with foundational identity providers
- ODK (Open Data Kit) — referenced as an optional field-agent enumeration framework
- Keycloak — referenced for realm configuration, agent identity provisioning, and beneficiary portal authentication
- G2P Connect — cited as an example interoperability standard
- Docker Hub — destination for built Docker images in Phase 2
- Helm — used for chart generation and deployment configuration in Phase 2

## Notes for synthesis

- Phases 3 (Sandbox), 4 (Pilot), and 5 (Full Rollout) are stubs. Only Phase 3 has any Discovery items (SSL/DNS); the Activities, References, Gap analysis, and Output sections for phases 3–5 are explicitly marked "to be added." Any entity or playbook page summarising the full implementation lifecycle should flag this incompleteness.
- The document states "Common pitfalls: none recorded yet" for all five phases — this is not an omission by the source but an explicit indication that the pitfall registry is empty pending operational evidence.
- Phase 3 Discovery items (SSL/DNS) are gathered during sandbox but apply to production — the source is explicit that this is intentional for sequencing Phase 5. This cross-phase data placement could confuse future readers if not surfaced.
- The `functional_id_length` Validation note ("typically nine to twelve; confirm with implementer if outside this range") is a soft constraint, not a hard one — the advisor is expected to flag but not block on out-of-range values.
- The document is written for machine consumption by the advisor, not for human readers; this affects how terse or prescriptive the language is and should be borne in mind when synthesising human-facing concept or entity pages from this source.
