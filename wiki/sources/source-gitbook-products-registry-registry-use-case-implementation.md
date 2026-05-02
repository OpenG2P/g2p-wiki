---
title: Use Case Implementation — Registry Playbook Contract
type: source
slug: source-gitbook-products-registry-registry-use-case-implementation
sources:
  - gitbook/products/registry/registry/use-case-implementation.md
related: []
tags:
  - registry
  - playbook
  - implementation
  - advisor
  - use-case
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 097272539df92bcb6339b7ae03545fe6e083fd9e96fc0b06973ab62fec688ebc
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md` — the operating contract for the OpenG2P Advisor when walking an implementer through an OpenG2P Registry deployment.

## Summary

This source defines a five-phase implementation playbook (Requirements, Build, Sandbox, Pilot, Full Rollout) for deploying OpenG2P Registry, structured explicitly for machine consumption by the OpenG2P Advisor. Each phase has a fixed internal schema: Purpose, Enter/Exit conditions, Discovery items, Activities, References, Gap analysis, and Output. Phases 1 (Requirements Analysis) and 2 (Build) are fully specified with Discovery items and Activities; Phases 3–5 are present as stubs with Purpose and Enter/Exit defined but remaining sections marked "to be added." A Phase Transition Protocol governs how the advisor moves between phases, requiring explicit implementer approval before advancing. Discovery items follow a strict schema (Ask, Why, Required, Type, with optional Affects, Follow-ups, Validation, Examples), and all Feature Discovery must be exhaustively classified before Phase 1 can close.

## Key claims

- The implementation proceeds through five phases: Requirements, Build, Sandbox, Pilot, and Full Rollout.
- Every Discovery item has mandatory fields: Ask, Why, Required, Type; and optional fields: Affects, Follow-ups, Validation, Examples.
- Phase 1 (Requirements Analysis) requires 13 Discovery items including country, implementing_organisation, registry_purpose, registration_channel, existing_data, functional_requirements, record_scale, and identifier_types.
- Phase 1 Product Feature Discovery is mandatory: every documented OpenG2P Registry feature must be classified as `required`, `not_required`, or `gap` before Phase 1 can end.
- Gap classification uses explicit evidence only: items are `Supported` only when explicit support is found in the knowledge base; otherwise they are `Gap`.
- The Phase 1 output is a Requirements Analysis Report with five sections: project context, discovered facts, requirements vs OpenG2P mapping, gaps summary, and resource requirements.
- Phase 2 (Build) requires 8 Discovery items including registry_name, registry_mnemonic, registers, register_columns, tables, table_columns, database_constraints, and functional_id_length.
- registry_mnemonic is constrained to lowercase letters and hyphens only, no whitespace, and must not include the word "registry".
- Phase 2 build produces three Docker images for services: staff-portal-api, partner-api, and celery.
- Phase 2 Activities (repository_setup, extension_customisation, docker_descriptor_customisation, image_build, code_commit) are executed automatically by the advisor's build executor after the implementer confirms the Build phase summary.
- The Phase Transition Protocol requires: informing the implementer that a phase report is ready, capturing requested changes, obtaining explicit approval, describing the next phase, and advancing only after explicit confirmation.
- Phases 3 (Sandbox), 4 (Pilot), and 5 (Full Rollout) are defined only at the Purpose and Enter/Exit level; their Discovery items, Activities, and Outputs are not yet specified.
- Full Rollout (Phase 5) explicitly includes data migration for brownfield implementations, staff training, and operational handover.

## Terminology introduced

- **registry_mnemonic** — a short identifier code used in filenames, image names, service names, and URLs; constrained to lowercase letters and hyphens, must not contain "registry".
- **registers** — distinct tables and entities within a registry, each corresponding to a primary record type.
- **Product Feature Discovery** — the mandatory activity in Phase 1 where every documented OpenG2P Registry feature is classified as required, not_required, or gap.
- **gap classification** — the process of marking requirements as `Supported` (with explicit evidence) or `Gap` (without), with gaps further classified as configurable-at-deploy, requires-customisation, or requires-upstream-change.
- **Phase Transition Protocol** — the fixed protocol the advisor follows after each phase report, requiring implementer review, approval, and explicit confirmation before advancing.
- **brownfield** — an implementation where existing data must be imported (contrasted with greenfield, which starts from fresh data collection).
- **greenfield** — a fresh data collection implementation with no prior data to import.

## Cross-references

- OpenG2P Registry (product being deployed)
- OpenG2P Advisor (the machine consumer of this playbook contract)
- MOSIP (referenced as an identity provider option under identifier_types)
- G2P Connect (referenced as an interoperability standard under interoperability_requirements)
- Farmer Registry (referenced as a worked example)
- National Social Registry (referenced as a worked example)
- Registry extensions repository (used in Phase 2 build activities)
- Registry docker repository (used in Phase 2 build activities)
- Registry build-contract page (referenced for exact source paths, target paths, and replacement rules)

## Notes for synthesis

- Phases 3–5 are explicitly incomplete stubs; any playbook page synthesised from this source for those phases will have near-empty Discovery and Activity sections and should be marked `needs-review` or `low` confidence.
- The "registry build-contract page" referenced in Phase 2 Activities is not this document — it is a separate source that specifies exact file paths and replacement patterns. That source should be ingested and linked before Phase 2 playbook pages are considered complete.
- The source explicitly states Common Pitfalls sections are empty ("none recorded yet") across all phases — this is intentional, not a gap to fill with invented content.
- The enum values for registry_type under the general-purpose follow-up (national social registry, farmer registry, family registry, health workers registry, disability registry, students registry, crop registry, land registry, vehicle registry, other) represent the full enumerated set as of this source.
- The build executor is described as performing Phase 2 Activities "automatically" — the advisor-to-build-executor interface is not described in this source and represents a gap worth tracking.
