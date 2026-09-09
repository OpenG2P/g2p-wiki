---
title: Use Case Implementation — OpenG2P Registry (Playbook Source)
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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: d26410c0746ca2339728c264267a7c96f851a70c14180ebf645c8be68112ea8c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/use-case-implementation
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md` in the OpenG2P documentation repository; the page notes that the Farmer Registry reference implementation has moved to `github.com/OpenG2P/farmer-registry`.

## Summary

This document is the machine-readable operating contract for the OpenG2P Advisor when walking an implementer through a Registry deployment. It defines a five-phase implementation process — Requirements, Build, Sandbox, Pilot, and Full Rollout — each with a fixed internal structure: Purpose, Enter/Exit criteria, Discovery items (each with a deterministic schema), Activities, References, Gap analysis, Output, and Common pitfalls. Phase 1 (Requirements Analysis) specifies roughly 70 structured discovery items spanning project context, registry typology, data-model design, identity (foundational and functional IDs), scoring, registration channels, approval workflows, integrations, benefit programmes, verifiable credentials, infrastructure, and volumetrics. Phase 2 (Build) describes a strictly ordered, abort-on-error, build-locally-first code-generation pipeline that takes the approved Phase 1 specification and produces two GitLab repositories, Docker images, and a verified local sandbox using the Farmer Registry as a reference template. The rigid format is declared intentional for machine consumption by the advisor.

## Key claims

- Implementation follows five phases: Requirements, Build, Sandbox, Pilot, Full Rollout, each with the same internal structure.
- Every Discovery item carries a fixed schema: Ask, Why, Required, Type, Impact, and optional Affects, Follow-ups, Validation, Examples.
- The `Impact` field classifies downstream effects as one of: `code`, `configuration`, `informational`, `deployment`, `migration` — distinct from `Affects` (which names specific downstream phases).
- A Phase Transition Protocol is applied uniformly after every phase: produce report → implementer reviews → explicit approval → describe next phase → explicit confirmation before advancing.
- Phase 1 gap classification marks every requirement as `Supported` (native or configuration) or `Gap`; gaps are further sub-classified as `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- Product Feature Discovery in Phase 1 is mandatory: every documented OpenG2P Registry feature must be classified as `required`, `not_required`, or `gap` before the phase can close.
- Phase 2 runs as one linear, abort-on-error, build-locally-first job; Activities 1–12 execute entirely on the advisor host with no GitLab side effects; Activities 13–16 push to GitLab only after all local checks pass.
- Phase 2 produces two GitLab private projects under `OpenG2P/g2p-advisor/<gitlab_user_handle>/`: `<registry_mnemonic>-extension` and `<registry_mnemonic>-deployment`, with Docker images tagged `:develop` in GitLab Container Registry.
- The Farmer Registry (`github.com/OpenG2P/farmer-registry`) is the reference template for Phase 2 code generation; the advisor clones it and substitutes from it.
- `organisation_mnemonic` (2–15 chars) prefixes all generated Docker image names and Helm chart names; `registry_mnemonic` (3–30 chars, no `registry` substring) drives Python package names, table prefixes, image names, and GitLab slugs.
- `register_mnemonics` map each Register/supporting table to a short code that becomes an ORM class suffix, Python module name, and database table name (`g2p_register_<mnemonic>s`).
- Phase 2 Activity 5 (`review_extension_code`) is a build-mode LLM second-pass review that emits structured findings with `critical` (abort) or `warning` (log, continue) severity before any Docker build runs.
- Foundational ID items are conditional on any Register having `registers_physical_object = PERSON`; functional ID items are conditional on `has_functional_id = yes`.
- Scoring items drive a scoring subsystem with configurable periodicity, event-driven recomputation, and optional cross-department publishing.
- Brownfield implementations (existing data to import) trigger a data-migration sub-track; greenfield implementations do not.
- The phase cannot be exited until Exit criteria are explicitly met (e.g., Phase 1 requires an approved Requirements Analysis Report; Phase 2 requires green smoke tests and published images).

## Terminology introduced

- **Discovery item** — a structured fact-elicitation unit with fixed fields (Ask, Why, Required, Type, Impact) used by the advisor to gather implementation requirements.
- **Impact** — field on each Discovery item classifying its downstream effect: `code`, `configuration`, `informational`, `deployment`, or `migration`.
- **Phase Transition Protocol** — standard advisor procedure for closing a phase: produce report, solicit review, obtain explicit approval, describe next phase, get confirmation to proceed.
- **Register** — a distinct named entity table within a Registry (e.g., Households Register, Individuals Register); each becomes its own ORM model, migration, and schema.
- **Supporting table** — a child entity linked to a Register via foreign key, capturing multi-valued attributes (e.g., a Land table per individual).
- **Registry mnemonic** — 3–30-char lowercase identifier driving all generated artefact naming: Python packages, table prefixes, image names, GitLab project slugs, service paths.
- **Organisation mnemonic** — 2–15-char lowercase identifier used as the leading segment of Docker image names and the Helm wrapper-chart name.
- **Register mnemonic** — per-Register/table short code that becomes Python module name, ORM class suffix, and database table name prefix.
- **Product Feature Discovery** — mandatory Phase 1 activity where every documented OpenG2P Registry feature is classified as `required`, `not_required`, or `gap`.
- **Gap classification** — per-requirement assessment producing `Supported` (native or configuration) or `Gap` (with sub-type: `configurable-at-deploy`, `requires-customisation`, `requires-upstream-change`).
- **Foundational ID** — nationwide identity system (e.g., AADHAAR, PHILSYS, Fayda) against which registrant identity is verified.
- **Functional ID** — department-issued ID distinct from the Foundational ID (e.g., Voter ID, Household ID, Pension ID).
- **KYC periodicity** — frequency at which individuals must re-verify their identity with the Foundational ID provider; drives scheduled re-verification jobs.
- **Greenfield** — implementation starting from fresh data collection; no migration sub-track.
- **Brownfield** — implementation with existing data to import; implies a migration sub-track across later phases.
- **build-locally-first** — Phase 2 execution policy: code does not reach GitLab until every local check (compile, sandbox bring-up, smoke tests) is green.
- **abort-on-error** — Phase 2 execution policy: a failed activity stops the phase immediately; no resume mid-flight; re-run restarts from Activity 1.
- **Requirements Analysis Report** — the Phase 1 output document: project context, discovered facts, requirements-vs-OpenG2P mapping, gaps summary, resource requirements.

## Cross-references

- OpenG2P Registry (the product being implemented throughout all phases)
- Farmer Registry (reference implementation cloned as Phase 2 code-generation template; now at github.com/OpenG2P/farmer-registry)
- GitLab (workspace for generated extension and deployment repositories, Container Registry for images)
- Keycloak (identity and access management for staff portal, agent profiles, and beneficiary portal authentication)
- eSignet / OAuth-OIDC (integration mechanism for Foundational ID verification)
- MOSIP (integration touchpoint referenced in Phase 1)
- ODK (Open Data Kit; optional framework for field-agent enumeration)
- G2P Connect (interoperability standard in scope for Phase 1 interoperability items)
- Verifiable Credentials (VC issuance and VC-based ingestion subsystems; separate discovery items for each direction)
- Celery (async worker for scheduled score recomputation, notifications, and bulk-export jobs)
- Docker / Docker Compose (sandbox bring-up and image build in Phase 2)
- Helm (wrapper chart generated in Phase 2 deployment repo)

## Notes for synthesis

- This document is the canonical source for the `playbook-registry-use-case-implementation` wiki page. The existing playbook page should be cross-checked against this source for coverage completeness, especially for Phase 2 Activities 7–16 and Phases 3–5, which were truncated in the provided content.
- The `Impact` field on Discovery items (`code`/`configuration`/`informational`/`deployment`/`migration`) is a first-class contract element in this source but is not listed in the CLAUDE.md playbook Discovery item schema. The synthesis pass should consider whether the playbook schema definition needs updating to include it.
- Phase 2's 16-Activity sequence is an operational contract for the advisor's build executor; any entity page for the advisor tool or a comparison page covering the build pipeline should reflect the strict ordering and the local-first / GitLab-last split.
- The farmer-registry relocation notice (now at `github.com/OpenG2P/farmer-registry`) should be reflected in any entity page for that repository.
- The `product_feature_discovery` and `gap_classification` activities in Phase 1 depend on the advisor having access to a complete OpenG2P Registry feature surface in its knowledge base — a gap in that feature surface propagates directly to coverage gaps in requirements analysis. This is worth tracking.
- The source was truncated before Phase 2 Activity 7 and all of Phases 3–5; the synthesis pass should treat coverage of those phases as incomplete until the full document is available.
