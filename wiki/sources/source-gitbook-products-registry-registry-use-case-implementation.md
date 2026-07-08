---
title: Registry Use Case Implementation (GitBook)
type: source
slug: source-gitbook-products-registry-registry-use-case-implementation
sources:
  - gitbook/products/registry/registry/use-case-implementation.md
related:
  - entity-farmer-registry
  - entity-openg2p-deployment
tags:
  - registry
  - implementation
  - playbook
  - advisor
  - requirements
  - build
  - deployment
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 4d9790fb388e8e382bb6f72eb25564d74b075da11d5542d936163708a44e05f9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/use-case-implementation
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md` — the machine-readable operating contract for the OpenG2P Advisor when guiding an implementer through deploying OpenG2P Registry.

## Summary

This document defines the full implementation lifecycle for OpenG2P Registry, structured into five phases: Requirements, Build, Sandbox, Pilot, and Full Rollout. Each phase has a fixed internal schema — Purpose, Enter/Exit conditions, Discovery items, Activities, References, Gap analysis, and Output — designed for deterministic machine consumption by the G2P Advisor. Phase 1 captures ~80 structured Discovery items across project context, registry typology, data model, identity, scoring, registration channels, workflows, integrations, infrastructure, and volumetrics, and ends with a Requirements Analysis Report. Phase 2 takes that approved specification and produces two GitLab repositories (an extension package and a deployment chart), Docker images, and a verified local sandbox, following a strict build-locally-first, abort-on-error execution model. The document also defines the Phase Transition Protocol governing how the advisor advances between phases — always with explicit implementer approval.

## Key claims

- A typical OpenG2P Registry implementation proceeds through exactly five phases: Requirements, Build, Sandbox, Pilot, and Full Rollout.
- Every Discovery item has eight possible fields: Ask, Why, Required, Type, Impact, Affects, Follow-ups, Validation, Examples; Impact is one of `code`, `configuration`, `informational`, `deployment`, or `migration`.
- Phase 1 produces a Requirements Analysis Report that must be explicitly approved before Phase 2 begins.
- Phase 2 generates two GitLab repositories: `<registry_mnemonic>-extension` (customised Python/ORM code) and `<registry_mnemonic>-deployment` (Dockerfiles, Helm wrapper chart, sandbox compose file).
- Phase 2 uses a build-locally-first policy: no artefacts are pushed to GitLab until all local checks — compilation, Docker image build, sandbox bring-up, and smoke tests — pass.
- Phase 2 Activities run in strict abort-on-error sequential order; Activities 1–12 happen locally, Activities 13–16 publish to GitLab.
- The code-generation reference is the Farmer Registry (`https://github.com/OpenG2P/farmer-registry`), cloned and adapted per-implementer.
- Generated extension tables follow the naming convention `g2p_register_<plural>` and model class naming `G2PRegister<Pascal>`.
- The Phase Transition Protocol requires: inform implementer, accept change requests, obtain explicit approval, describe next phase, await confirmation before advancing.
- `product_feature_discovery` in Phase 1 is mandatory: every documented OpenG2P Registry feature must be classified as `required`, `not_required`, or `gap` before the phase ends.
- Gap classification recognises three levels: `configurable-at-deploy`, `requires-customisation`, `requires-upstream-change`.
- Brownfield implementations unlock a data-migration sub-track; greenfield does not.
- The generated `.gitlab-ci.yml` is disabled by default (`workflow.rules: when: never`) in v0.x — builds happen locally.

## Terminology introduced

- **Discovery item** — a structured fact-gathering unit with fixed schema (Ask, Why, Required, Type, Impact, etc.) that the advisor uses to elicit implementer requirements.
- **Phase Transition Protocol** — the fixed procedure the advisor follows at the end of every phase: inform, accept changes, obtain approval, describe next phase, await confirmation.
- **build-locally-first** — Phase 2 policy requiring all local checks to pass before any GitLab push occurs.
- **abort-on-error** — Phase 2 execution policy: if any activity fails, no subsequent activity starts.
- **organisation_mnemonic** — a 2–15-character lowercase code identifying the implementing organisation, used as a leading segment in generated Docker image names.
- **registry_mnemonic** — a 3–30-character lowercase code identifying the specific registry, used in package names, table prefixes, image names, and GitLab project slugs.
- **register_mnemonics** — per-Register/Table short codes used in code generation (Python module names, ORM class suffixes, database table names).
- **product_feature_discovery** — the mandatory Phase 1 activity of classifying every documented OpenG2P Registry feature as `required`, `not_required`, or `gap`.
- **gap_classification** — categorisation of unsupported requirements as `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- **Requirements Analysis Report** — the Phase 1 output document: project context, discovered facts, requirements-vs-OpenG2P mapping, gaps summary, and resource requirements.
- **brownfield** — an implementation that has existing data to import (triggers migration sub-track).
- **greenfield** — a fresh data-collection implementation (no migration sub-track).
- **functional ID** — a department-issued identifier distinct from the national foundational ID; tracked with its own generation, encoding, and ownership rules.
- **foundational ID** — a national identity credential (e.g., AADHAAR, PHILSYS, Fayda) used for identity verification.
- **KYC periodicity** — the configured frequency at which individuals must re-verify against the foundational identity provider.
- **Programme Register** — the subsystem tracking benefit-programme memberships within the registry.
- **T-shirt size** — a simplified Helm resource profile (`small | medium | large`) used to size per-component replicas and CPU/memory requests.

## Cross-references

- OpenG2P Registry (the product being implemented)
- Farmer Registry (used as the Phase 2 code-generation reference)
- MOSIP / eSignet (foundational ID integration and OAuth/OIDC)
- Keycloak (realm configuration, agent and beneficiary authentication)
- ODK (open-source field enumeration framework, optional integration)
- GitLab (repository hosting, Container Registry, CI pipelines)
- G2P Connect (interoperability standard, mentioned in interoperability Discovery item)
- Novu (notification delivery, implied by notification subsystem)
- Celery (worker for scheduled jobs: score recomputation, periodic exports)
- Verifiable Credentials (issuance and ingestion subsystems)
- DCI (Digital Convergence Initiative, referenced in cross-department registry context)

## Notes for synthesis

- The document is explicitly truncated — Phase 2 Activities are cut off mid-sentence (Activity 8 is incomplete), and Phases 3–5 are entirely absent from the ingested text. The playbook synthesis pass should treat Phase 2 as partially captured and Phases 3–5 as missing; `confidence` on any Phase 3+ playbook pages should be `needs-review` until the full source is available.
- The `Impact` field on Discovery items is a richer signal than `Affects`: it distinguishes which items drive code generation vs. configuration vs. deployment topology vs. migration planning. This distinction is useful for the advisor's decision logic and should be surfaced in the playbook entity page.
- The document states Common pitfalls for Phase 1 is "(none recorded yet)" — this field is intentionally empty and should not be treated as a gap.
- The Phase 2 build references Farmer Registry as the substitution surface for code generation; the relationship between Farmer Registry and the generated extension is structural (template → customised copy), not a runtime dependency.
- `product_feature_discovery` is described as mandatory but the feature list it references ("every feature documented for OpenG2P Registry") is not enumerated in this document — it points to an external knowledge base. The synthesis pass cannot fully reconstruct this activity without a complementary source enumerating the Registry feature surface.
