---
title: Use Case Implementation — OpenG2P Registry Advisor Contract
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
created: 2026-05-03T00:00:00.000Z
updated: 2026-05-03T00:00:00.000Z
confidence: high
source_hash: c242d8e30dd097973076d4b0ed4699e10360800d2c0ef44bd9315fd5aedd95bf
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md` — the operating contract for the OpenG2P Advisor when walking an implementer through deploying OpenG2P Registry.

## Summary

This document defines the machine-readable contract that governs the OpenG2P Advisor during a Registry implementation engagement. It specifies five sequential implementation phases (Requirements, Build, Sandbox, Pilot, Full Rollout), each with a fixed internal structure: Purpose, Enter/Exit criteria, Discovery items, Activities, References, Gap analysis, Output, and Common pitfalls. The Discovery item schema is the primary contract artefact: every item carries Ask, Why, Required, Type, and optional Affects/Follow-ups/Validation/Examples fields. Phases 1 and 2 are fully specified; Phases 3–5 have purpose and enter/exit stubs only, with all detail sections marked "to be added." A Phase Transition Protocol mandates explicit implementer approval before advancing between phases.

## Key claims

- Five implementation phases are defined: Requirements Analysis (Phase 1), Build (Phase 2), Sandbox (Phase 3), Pilot (Phase 4), Full Rollout (Phase 5).
- Every Discovery item has a canonical schema with fields: Ask, Why, Required, Type, and optionally Affects, Follow-ups, Validation, Examples.
- Phase 1 collects over 70 discrete Discovery items across thematic blocks: project context, registry typology, registers and structure, foundational ID, functional ID, scores, registration channels, required documents, approval workflows, edits, agent support, beneficiary portal, integrations, benefit programs, verifiable credentials, cards, notifications, greenfield vs brownfield, infrastructure, technology operations, and volumetrics.
- Phase 1 exit requires a completed Requirements Analysis Report with sections for project context, discovered facts, requirements-vs-OpenG2P mapping (support levels: native/configuration/partial/gap), gaps summary, and resource requirements.
- Phase 2 uses the Farmer Registry (`https://github.com/OpenG2P/farmer-registry`) as the structural reference template for code generation.
- Phase 2 activities include cloning the reference, generating extensions and Docker descriptors, compiling until clean, reviewing against specifications, and pushing images to a private Docker Hub repository.
- Phase 2 Discovery items cover: registry_mnemonic (lowercase letters and hyphens only, must not include the word "registry"), UI theme, exact column definitions (name, type, nullable, default), database constraints, and notification payloads per event.
- The `gap_classification` activity in Phase 1 marks requirements as Supported or Gap based on explicit evidence in the knowledge base, not assumption; gaps are further classified as configurable-at-deploy, requires-customisation, or requires-upstream-change.
- The Phase Transition Protocol requires explicit implementer approval of the phase report before proceeding; the implementer may request changes that regenerate the report.
- Phases 3–5 have only stub content; their Discovery items, Activities, Gap analysis, and Output are all "to be added."

## Terminology introduced

- **Discovery item** — a structured fact-collection unit with a fixed schema (Ask, Why, Required, Type, and optional fields); the advisor's atomic unit of requirements elicitation.
- **working_case** — the running record of all fact-key/answer pairs accumulated across phases; consumed by build activities.
- **registry_mnemonic** — a short, lowercase, hyphen-only identifier used in filenames, image names, service names, and URLs; must not include the word "registry."
- **Product Feature Discovery** — a mandatory Phase 1 activity in which the advisor classifies every documented Registry feature as required, not_required, or gap.
- **gap_classification** — Phase 1 activity that maps each functional requirement and feature to Supported or Gap, with a sub-classification for gaps.
- **Phase Transition Protocol** — the fixed handoff procedure between phases: present report, capture changes, obtain approval, describe next phase, confirm readiness.
- **Farmer Registry** — the reference repository (`https://github.com/OpenG2P/farmer-registry`) used as the structural baseline in Phase 2 code generation.
- **foundational ID** — a nationwide identity issued by a national authority (e.g., Aadhaar, PHILSYS, Fayda).
- **functional ID** — a department-issued identifier specific to the registry programme (e.g., Household ID, Pension ID).
- **brownfield** — an implementation where existing data must be imported, as opposed to greenfield (fresh collection).
- **scores** — computed numeric values per register record (e.g., poverty score, disability score) driven by a scheduling and event-recomputation pipeline.

## Cross-references

- OpenG2P Registry (staff portal, partner API, celery workers, Helm chart)
- Farmer Registry reference repository
- MOSIP / eSignet for foundational ID verification and OAuth/OIDC integration
- Keycloak for user realm and authentication management
- ODK (Open Data Kit) for field agent enumeration support
- G2P Connect interoperability standard
- OpenG2P Beneficiary Portal
- Verifiable Credentials (VC) issuance and ingestion subsystem
- Docker Hub (private repository) for build artefact storage

## Notes for synthesis

- Phases 3 (Sandbox), 4 (Pilot), and 5 (Full Rollout) are stubs; any playbook pages for those phases must note the content gap and set confidence to needs-review until the source is updated.
- The document is explicitly described as "structured for machine consumption" and intentionally rigid — synthesis should preserve the Discovery item schema faithfully when generating playbook pages.
- The `product_feature_discovery` activity references "every feature documented for OpenG2P Registry" but does not enumerate those features inline; the synthesis pass must link to the Registry feature-surface entity page to make this actionable.
- Resource requirements in the Phase 1 output (deployment architecture, compute specs) are sourced "from the knowledge base only" — this implies a separate entity or concept page must exist for Registry deployment profiles; if absent, flag as a gap.
- Common pitfalls sections are empty for all five phases ("none recorded yet"), indicating this document is an early-stage artefact.
