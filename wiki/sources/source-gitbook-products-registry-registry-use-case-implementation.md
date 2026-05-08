---
title: Use Case Implementation — OpenG2P Registry Advisor Playbook
type: source
slug: source-gitbook-products-registry-registry-use-case-implementation
sources:
  - gitbook/products/registry/registry/use-case-implementation.md
related:
  - entity-farmer-registry
tags:
  - registry
  - playbook
  - advisor
  - requirements
  - implementation
  - discovery
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: c1e6fb8137fca92b06a69f5b57075a83fe91bf94526bbd0b6ce2423a73e0a8ab
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/use-case-implementation
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md`, part of the OpenG2P Registry product documentation tree.

## Summary

This document is the machine-readable operating contract for the OpenG2P Advisor when guiding an implementer through a Registry deployment. It defines five implementation phases — Requirements, Build, Sandbox, Pilot, and Full Rollout — each with a fixed internal structure: Purpose, Enter/Exit criteria, Discovery items, Activities, References, Gap analysis, Output, and Common pitfalls. Phase 1 captures ~70 structured Discovery items covering registry typology, schema design, foundational and functional ID configuration, scoring, registration channels, integrations, benefit programmes, verifiable credentials, infrastructure, and volumetrics; the phase ends with a Requirements Analysis Report that the advisor generates and the implementer explicitly approves. Phase 2 takes the approved specification and produces two GitLab repositories (`<mnemonic>-extension` and `<mnemonic>-deployment`), publishes Docker images via GitLab CI to the Container Registry, generates a Python test suite, brings up a local sandbox, and runs smoke tests — all as one linear abort-on-error job. The document's Discovery item schema defines eight fields (Ask, Why, Required, Type, Impact, Affects, Follow-ups, Validation, Examples), and the Phase Transition Protocol mandates explicit implementer approval before any phase advance. The source was truncated at Phase 2 activity step 10 and does not include Phases 3–5.

## Key claims

- A typical Registry implementation has five phases: Requirements, Build, Sandbox, Pilot, Full Rollout.
- Every Discovery item carries an `Impact` field classifying downstream effect as one of: `code`, `configuration`, `informational`, `deployment`, or `migration`.
- Phase 1 ends only when a Requirements Analysis Report is explicitly approved by the implementer; the Phase Transition Protocol applies identically after every phase.
- Phase 1 Product Feature Discovery is mandatory: every documented Registry feature must be classified as `required`, `not_required`, or `gap` before the phase can close.
- Gap classification uses three sub-categories: `configurable-at-deploy`, `requires-customisation`, `requires-upstream-change`.
- Phase 2 runs as one linear abort-on-error job; there is no mid-flight resume — a failure requires fixing the root cause and rerunning from scratch.
- The structural baseline for Phase 2 code generation is the Farmer Registry reference repository (`github.com/OpenG2P/farmer-registry`), pinned at the latest `develop` SHA.
- Generated artefacts follow naming conventions driven by `organisation_mnemonic` and `registry_mnemonic`: Docker images, Helm chart names, Python package names, database table prefixes, and GitLab project slugs all derive from these two Discovery items.
- Phase 2 produces two private GitLab repositories under `OpenG2P/g2p-advisor/<gitlab_user_handle>/`: `<registry_mnemonic>-extension` and `<registry_mnemonic>-deployment`.
- The generated test suite has two layers: API tests (`pytest` + `httpx`) and UI tests (`pytest-playwright`, headless Chromium); the phase exits only if both pass.
- Brownfield implementations (existing data to import) trigger a migration sub-track; this is gated by the `existing_data` Discovery item.
- The `registry_typology` enum distinguishes `specific-programme` from `general-purpose` registries; this drives the feature surface surfaced during Product Feature Discovery.
- Each Register's physical object kind (PERSON, HOUSE, VEHICLE, SCHOOL, FARM, LAND PARCEL, etc.) anchors ID generation rules and UI defaults.
- Scoring is an optional subsystem controlled by `has_scores`; scores can be event-driven (recomputed on attribute change) and/or periodic (scheduled celery jobs).
- Keycloak is the identity/authentication layer for staff users, agents, and (optionally) beneficiaries; configuration is driven by `supported_languages`, `agent_profile_management`, and `beneficiary_portal_access_management`.
- The Phase 2 Helm wrapper chart wraps the `openg2p-registry` base chart; resource sizing is driven by `helm_resource_profile` (t-shirt sizes or per-component overrides).

## Terminology introduced

- **Discovery item** — a structured fact the advisor must elicit, with fixed fields: Ask, Why, Required, Type, Impact, and optional Affects / Follow-ups / Validation / Examples.
- **Impact** — classification of a Discovery item's downstream effect: `code`, `configuration`, `informational`, `deployment`, `migration`.
- **Phase Transition Protocol** — the fixed sequence (report → implementer review → corrections → approval → next-phase preview → explicit confirmation) that governs every phase boundary.
- **Product Feature Discovery** — the mandatory activity in Phase 1 where the advisor surfaces every documented Registry feature not raised by the implementer and classifies it as `required`, `not_required`, or `gap`.
- **Gap classification** — categorising unsupported requirements as `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- **organisation_mnemonic** — 2–15 character lowercase identifier for the implementing organisation; prefixes Docker image names and Helm chart names.
- **registry_mnemonic** — 3–30 character lowercase identifier for the specific registry; drives Python package names, table prefixes, GitLab project slugs, service paths.
- **register_mnemonic** — per-Register/Table short identifier used in ORM class names, table names (`g2p_register_<mnemonic>s`), and service path components.
- **Foundational ID** — the nationwide identity credential (e.g., AADHAAR, PHILSYS, Fayda); governs identity verification integration design.
- **Functional ID** — a programme- or department-issued identifier for Register records, distinct from the Foundational ID; generated locally or via external department.
- **Brownfield** — implementation mode where existing registry data must be imported; triggers the migration sub-track.
- **Greenfield** — implementation mode with fresh data collection; no migration sub-track.
- **Farmer Registry** — the reference OpenG2P Registry implementation used as the structural substitution baseline in Phase 2 code generation.
- **working_case** — the advisor's per-project state store (in Postgres, not this repo) that holds recorded Discovery item values.

## Cross-references

- OpenG2P Registry (the product being deployed)
- Farmer Registry (reference repository at `github.com/OpenG2P/farmer-registry`)
- Keycloak (IAM layer for staff, agent, and beneficiary authentication)
- eSignet / OAuth-OIDC (Foundational ID verification integration mechanism)
- MOSIP (referenced as an interoperability integration example)
- G2P Connect (referenced as an interoperability standard)
- ODK (optional field-agent enumeration framework)
- GitLab (workspace hosting generated extension and deployment repositories)
- Celery (background worker for scoring and scheduled jobs)

## Notes for synthesis

- The source is truncated: the content ends mid-sentence at Phase 2 Activity step 10 (`produce_build_report`) and Phases 3 (Sandbox), 4 (Pilot), and 5 (Full Rollout) are entirely absent. Any playbook pages covering those phases must be sourced from another document.
- The document states it is "structured for machine consumption" — it is the advisor's operating contract, not a human narrative. The Discovery item schema and Phase Transition Protocol are normative; the entity synthesis pass should treat them as canonical.
- `working_case` is explicitly stated to live in the advisor's Postgres, not in this repo — confirm this matches the deployment architecture when writing entity pages for the advisor.
- The Phase 2 execution model (linear, abort-on-error, idempotent-at-whole-run) is an architectural constraint worth capturing in any entity page for the advisor build system.
- "Common pitfalls" sections are empty in both Phase 1 and Phase 2 as of this source version — "(none recorded yet)" — indicating the playbook is still being populated from field experience.
- The `helm_resource_profile` t-shirt sizing (small/medium/large) and the five expected Docker image names (`staff-portal-api`, `partner-api`, `celery`, `staff-portal-ui`, `db-seed`) are the canonical deployment surface for a generated registry stack.
