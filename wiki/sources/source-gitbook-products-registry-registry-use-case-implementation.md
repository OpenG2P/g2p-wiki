---
title: Registry Use-Case Implementation — Advisor Operating Contract
type: source
slug: source-gitbook-products-registry-registry-use-case-implementation
sources:
  - gitbook/products/registry/registry/use-case-implementation.md
related: []
tags:
  - registry
  - use-case
  - playbook
  - advisor
  - discovery
  - implementation
  - phases
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_hash: 085f0a076c153671c794b6540c98f20a8c81256f0b26099dd3f9542489071a69
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/use-case-implementation
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md`, part of the OpenG2P documentation's Registry product section.

## Summary

This document is the machine-readable operating contract the OpenG2P Advisor follows when guiding an implementer through a Registry deployment. It defines five sequential phases — Requirements, Build, Sandbox, Pilot, and Full Rollout — each with a fixed internal structure: Purpose, Enter/Exit preconditions, Discovery items (structured fact-collection), Activities, References, Gap analysis, Output, and Common pitfalls. Phase 1 (Requirements Analysis) is the most detailed, containing over 80 Discovery items organised into thematic blocks covering project context, registry typology, schema design, identity, scoring, channels, workflows, integrations, infrastructure, and volumetrics. Phase 2 (Build) describes a linear, abort-on-error, build-locally-first job that generates two GitLab repositories (an extension repo and a deployment repo) by adapting the Farmer Registry as a reference template, builds Docker images locally, runs a sandbox, and publishes artefacts to GitLab only after all local checks are green. A Phase Transition Protocol governs advancement between phases, requiring explicit implementer approval of each phase's output report before the next phase begins.

## Key claims

- The document is explicitly structured for machine consumption; its rigid schema is intentional.
- A typical Registry implementation has five phases: Requirements, Build, Sandbox, Pilot, and Full Rollout.
- Every Discovery item carries seven potential fields: Ask, Why, Required, Type, Impact, Affects (optional), Follow-ups (optional), Validation (optional), Examples (optional).
- The `Impact` field classifies the downstream effect of each Discovery answer into one of five categories: `code`, `configuration`, `informational`, `deployment`, `migration`.
- Phase 1 Discovery items are grouped into thematic blocks: project context, registry typology, registers and structure, foundational ID, functional ID, scores, registration channel and enumeration, required documents, workflow (record acceptance), changes/edits, agent support, beneficiary portal, integrations with other departments, benefit programs, verifiable credentials, cards and printouts, notifications, greenfield vs brownfield decision, open-ended functional requirements, infrastructure, technology operations, volumetrics, usage stats, and interoperability.
- Phase 1 ends only when a Requirements Analysis Report has been produced and explicitly approved; the report must include project context, all discovered facts, a requirements-vs-OpenG2P mapping, a gaps summary, and resource requirements.
- Phase 1 gap analysis classifies every requirement as `Supported` (native or via configuration) or `Gap`, and every gap as `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- Phase 2 uses two governing policies: build-locally-first (no GitLab side effects until all local checks pass) and abort-on-error (any failed Activity halts the entire phase).
- Phase 2 generates code by adapting the Farmer Registry (`https://github.com/OpenG2P/farmer-registry`) as a reference template, substituting implementer-specific mnemonics, models, schemas, services, ID generators, seed SQL, Dockerfiles, Helm charts, and sandbox compose files.
- Phase 2 produces two GitLab repositories per implementation: `<registry_mnemonic>-extension` and `<registry_mnemonic>-deployment`, created under a per-implementer subgroup at `OpenG2P/g2p-advisor/<gitlab_user_handle>/`.
- Phase 2 includes a structured LLM-driven code review step (Activity 5) that checks generated files against Discovery inputs as ground truth, with `critical` findings aborting the phase and `warning` findings logged but non-blocking.
- Phase 2 generated Docker images are tagged `:develop` and named `<org>-<registry_mnemonic>-<service>:develop`.
- The Phase Transition Protocol requires: informing the implementer the phase report is ready, capturing requested changes and regenerating, obtaining explicit approval, describing the next phase, and receiving explicit confirmation before advancing.
- The beneficiary portal, verifiable credential issuance, card generation, scoring subsystem, notification subsystem, ODK integration, and offline/sync features are all conditional on specific Discovery answers.
- Brownfield implementations trigger a data-migration sub-track gated on `existing_data = brownfield`.
- The functional ID generator's exact encoding pattern (prefix, suffix, separator, body kind, body length) is a required Phase 2 Discovery item, separate from Phase 1's high-level format capture.

## Terminology introduced

- **Discovery item** — a structured fact-collection unit with fixed fields (Ask, Why, Required, Type, Impact, and optional Affects/Follow-ups/Validation/Examples); the advisor's atomic unit of requirements capture.
- **Impact** — a Discovery item field classifying the downstream effect: `code`, `configuration`, `informational`, `deployment`, or `migration`.
- **Phase Transition Protocol** — the mandatory approval and hand-off procedure between any two consecutive phases.
- **build-locally-first** — the Phase 2 policy that all generation, compilation, Docker build, sandbox, and smoke tests complete on the advisor host before any GitLab push or publish.
- **abort-on-error** — the Phase 2 policy that a failed Activity halts the entire phase with no mid-flight resume.
- **organisation_mnemonic** — a 2–15-character lowercase identifier for the implementing organisation, prefixed to all generated Docker image names.
- **registry_mnemonic** — a 3–30-character lowercase identifier for the specific registry, used in Python package names, table prefixes, image names, and GitLab project slugs.
- **register_mnemonic** — a per-Register/Table short identifier used in ORM class names, table names (`g2p_register_<mnemonic>s`), and service paths; distinct from `registry_mnemonic`.
- **extension repo** — the generated GitLab repository (`<registry_mnemonic>-extension`) containing customised Python models, schemas, services, ID generators, and seed SQL.
- **deployment repo** — the generated GitLab repository (`<registry_mnemonic>-deployment`) containing Dockerfiles, Helm wrapper chart, sandbox compose file, and CI stub.
- **Product Feature Discovery** — a mandatory Phase 1 activity that classifies every documented OpenG2P Registry feature as `required`, `not_required`, or `gap` for the specific implementation.
- **gap_classification** — the Phase 1 activity that marks each requirement/feature as `Supported` or `Gap`, and further classifies gaps as `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- **Foundational ID** — the nationwide identity issued by a national identity authority (e.g., AADHAAR, PHILSYS, Fayda); distinct from the registry's own Functional ID.
- **Functional ID** — the registry-specific identifier issued to registrants, which the registry may generate locally or obtain from an external department.
- **Registry typology** — the high-level classification of a registry as `specific-programme` or `general-purpose`.
- **Register** — a distinct entity type managed by the registry (e.g., Households, Individuals), each becoming a table in the generated schema.
- **Supporting table** — a child entity capturing multi-valued attributes linked to a Register via foreign key (e.g., Land Holdings per Individual).
- **brownfield** — an implementation that imports data from an existing system, triggering a data-migration sub-track.
- **greenfield** — an implementation starting from fresh data collection with no existing data to import.
- **Programme Register** — a feature tracking benefit-programme memberships for registrants.
- **KYC periodicity** — the scheduled frequency at which individuals re-verify themselves against the Foundational ID provider.

## Cross-references

- OpenG2P Registry (the product being implemented)
- Farmer Registry (used as the reference template for Phase 2 code generation)
- OpenG2P Advisor (the system this document governs)
- MOSIP (referenced as an integration touchpoint for foundational identity)
- eSignet (referenced for OAuth/OIDC integration with foundational ID providers)
- ODK (referenced as a potential field-agent enumeration framework)
- G2P Connect (referenced as an interoperability standard)
- Keycloak (referenced for authentication realm configuration, agent and beneficiary portal access)
- GitLab (the platform where generated repositories and Docker images are published)
- Verifiable Credentials (referenced as both an ingestion mechanism and an issuance output)
- DCI (Digital Convergence Initiative, implied by G2P Connect mention)

## Notes for synthesis

- The document is truncated in the provided content — Phase 2 ends mid-sentence at Activity 8 (`compile_deployment`), and Phases 3–5 (Sandbox, Pilot, Full Rollout) are not present in this source. The playbook synthesis pass should flag that the source covers only Phases 1 and 2 completely; Phases 3–5 require additional source files.
- The `Common pitfalls` section for Phase 1 is explicitly empty ("none recorded yet"), indicating this document is a living contract still being populated from real implementations.
- The Phase 2 execution model note that "CI is disabled in v0.x because builds happen locally" and the `.gitlab-ci.yml` is stubbed with `workflow.rules: when: never` is a significant architectural decision worth capturing in the entity page: the build toolchain is advisor-hosted, not GitLab-CI-driven.
- The distinction between `organisation_mnemonic` and `registry_mnemonic` and `register_mnemonic` is a three-level naming hierarchy that the code generation pass depends on; synthesis should preserve this distinction precisely.
- The Phase 2 code-review Activity (Activity 5) is itself LLM-driven — it's a structured second-pass review comparing generated files against Discovery items, with a `submit_findings` tool call. This means Phase 2 nests an LLM call inside an LLM-orchestrated build job, which is architecturally notable.
- The `functional_id_encoding_pattern` Discovery item in Phase 2 is explicitly described as refining Phase 1's high-level capture — synthesis should note that ID generation requires both Phase 1 and Phase 2 inputs, and neither alone is sufficient.
