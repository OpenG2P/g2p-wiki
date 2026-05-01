---
title: Use Case Implementation — OpenG2P Registry
type: source
slug: source-gitbook-products-registry-registry-use-case-implementation
sources:
  - gitbook/products/registry/registry/use-case-implementation.md
related: []
tags:
  - registry
  - implementation
  - playbook
  - advisor
  - discovery
  - deployment
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 097272539df92bcb6339b7ae03545fe6e083fd9e96fc0b06973ab62fec688ebc
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md`, part of the OpenG2P Registry product documentation.

## Summary

This page is the machine-readable operating contract for the OpenG2P Advisor when guiding an implementer through a Registry deployment. It defines a five-phase implementation lifecycle — Requirements, Build, Sandbox, Pilot, and Full Rollout — each with a fixed internal structure: Purpose, Enter/Exit criteria, Discovery items, Activities, References, Gap analysis, Output, and Common pitfalls. Phases 1 (Requirements Analysis) and 2 (Build) are fully specified; Phases 3–5 contain purpose and entry criteria but have placeholders for all other sections. The Discovery item schema is the advisor's core contract: every item carries Ask, Why, Required, Type, and optional Affects, Follow-ups, Validation, and Examples fields. A Phase Transition Protocol governs how the advisor moves between phases, requiring explicit implementer approval of each phase report before proceeding.

## Key claims

- A typical Registry implementation has five phases: Requirements, Build, Sandbox, Pilot, and Full Rollout.
- Every Discovery item has a fixed schema with fields: Ask, Why, Required, Type, and optionally Affects, Follow-ups, Validation, Examples.
- Phase 1 (Requirements Analysis) collects 13 Discovery items covering country, implementing organisation, registry purpose, use-case detail, registration channel, required documents, existing data (greenfield vs. brownfield), functional requirements, sandbox preference, production infrastructure, record scale, identifier types, and interoperability requirements.
- Phase 1 ends with a Requirements Analysis Report covering project context, discovered facts, requirements-vs-OpenG2P mapping, gaps summary, and resource requirements.
- Phase 2 (Build) collects 8 Discovery items covering registry name, registry mnemonic, registers, register columns, additional tables, table columns, database constraints, and functional ID length.
- The registry mnemonic must be lowercase letters and hyphens only, with no whitespace and must not include the word "registry".
- Phase 2 produces three Docker images for services named `staff-portal-api`, `partner-api`, and `celery`.
- The build flow involves cloning a registry extensions repository and a registry docker repository, copying a reference farmer-extension folder, updating build descriptors, and running the build script.
- Product Feature Discovery in Phase 1 is mandatory: every documented OpenG2P Registry feature must be classified as `required`, `not_required`, or `gap` before the phase can end.
- Gap classification uses three categories: `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- The Phase Transition Protocol requires the advisor to obtain explicit implementer approval of each phase report before advancing.
- Phases 3 (Sandbox), 4 (Pilot), and 5 (Full Rollout) have purpose statements and entry criteria defined but all other sections are marked as placeholders ("to be added").
- Phase 5 explicitly mentions data migration as a concern for brownfield implementations.
- Resource requirement recommendations use three deployment tiers: `single-node`, `three-node`, or `full-scale`.

## Terminology introduced

- **Discovery item** — a structured fact-gathering unit with fixed fields (Ask, Why, Required, Type, and optional Affects, Follow-ups, Validation, Examples) that the advisor uses to elicit implementation details.
- **registry\_mnemonic** — a short identifier code (lowercase letters and hyphens, no "registry") used in filenames, image names, service names, and URLs.
- **register** — a distinct table and entity in generated registry code, corresponding to a primary record type (e.g., farmers, health workers).
- **Product Feature Discovery** — a mandatory Phase 1 activity in which every documented Registry feature is classified as `required`, `not_required`, or `gap`.
- **gap classification** — categorisation of unsupported requirements as `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- **Phase Transition Protocol** — the fixed sequence for moving between phases: produce report, allow revision, obtain explicit approval, describe next phase, confirm readiness, advance.
- **brownfield** — an implementation that has existing data to import, as opposed to greenfield (fresh data collection).
- **greenfield** — a fresh data collection implementation with no existing data to import.

## Cross-references

- OpenG2P Registry (the product being deployed)
- OpenG2P Advisor (the machine consumer of this contract)
- MOSIP (referenced as an identifier scheme and interoperability option)
- G2P Connect (referenced as an interoperability standard)
- Registry extensions repository (cloned during Phase 2 build)
- Registry docker repository (cloned during Phase 2 build)
- Registry build-contract page (canonical reference for Phase 2 build mechanics)
- Farmer Registry (cited as a worked example and reference extension)
- National Social Registry (cited as a worked example)

## Notes for synthesis

- Phases 3 (Sandbox), 4 (Pilot), and 5 (Full Rollout) are explicitly incomplete — their Discovery items, Activities, References, Gap analysis, and Output sections contain only placeholders. Any entity or playbook page derived from this source should flag these phases as stubs pending further documentation.
- The document states that the "precise mechanics — exact source paths, target paths, and replacement patterns" for Phase 2 build activities are documented on a separate "registry build-contract page"; that page is not included in this source and should be sought as a separate ingest target.
- The page explicitly states it is structured for machine consumption by the advisor, not for human readability — this is an unusual self-description that synthesis passes should treat as authoritative about the page's purpose.
- The reference to a "farmer-extension" folder as the template for Phase 2 build implies that a Farmer Registry was the first implementation and serves as the canonical reference; the synthesis pass should verify whether a dedicated Farmer Registry source exists.
