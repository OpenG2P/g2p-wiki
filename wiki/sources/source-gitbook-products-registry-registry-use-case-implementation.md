---
title: 'OpenG2P Registry: Use Case Implementation Playbook'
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
  - deployment
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: 934d6401e843041e44ad02e6d6af1d6f6d0904322b2a0384e4a880af9dd38c5b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/use-case-implementation
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md` — the operating contract for the OpenG2P Advisor when guiding an implementer through a full Registry deployment.

## Summary

This document defines a five-phase implementation playbook (Requirements, Build, Sandbox, Pilot, Full Rollout) structured for machine consumption by the G2P Advisor. Phase 1 (Requirements Analysis) comprises an exhaustive set of Discovery items covering project context, registry typology, data model, identity (foundational and functional IDs), scoring, registration channels, documents, workflows, integrations, benefit programmes, verifiable credentials, notifications, greenfield vs. brownfield, infrastructure, and volumetrics. Phase 2 (Build) takes the approved Phase 1 specification and produces two GitLab repositories (`<mnemonic>-extension` and `<mnemonic>-deployment`), locally-built Docker images, and a smoke-tested sandbox; it runs as a linear abort-on-error, build-locally-first job. Each Discovery item carries a fixed schema (`Ask`, `Why`, `Required`, `Type`, `Impact`, and optional `Affects`, `Follow-ups`, `Validation`, `Examples`). The Phase Transition Protocol requires explicit implementer approval of the phase report before the advisor advances to the next phase.

## Key claims

- The implementation proceeds through five named phases: Requirements, Build, Sandbox, Pilot, and Full Rollout; each phase has a defined internal structure of Purpose, Enter/Exit, Discovery items, Activities, References, Gap analysis, Output, and Common pitfalls.
- Every Discovery item includes an `Impact` field typed as one of: `code`, `configuration`, `informational`, `deployment`, `migration`; this field determines downstream effect on generated artefacts.
- Phase 1 produces a Requirements Analysis Report that must be explicitly approved by the implementer before Phase 2 begins.
- Phase 2 is a linear, abort-on-error, build-locally-first job comprising 15 sequentially numbered Activities; Activities 1–11 produce no GitLab side effects; Activities 12–15 publish to GitLab only after all local checks pass.
- The generated Phase 2 artefacts are: an `<org>-<mnemonic>-extension` GitLab project (customised Python extension package), an `<org>-<mnemonic>-deployment` GitLab project (Dockerfiles, Helm wrapper chart, sandbox compose file), and a generated pytest suite (API + Playwright UI tests).
- The Phase 2 build is idempotent at the granularity of the whole run: re-running rewrites the workspace, replaces the local sandbox, force-pushes to GitLab, and overwrites the same image tags.
- The Farmer Registry (`https://github.com/OpenG2P/farmer-registry`) serves as the reference implementation that Phase 2 adapts via code generation and name substitution.
- Product Feature Discovery (Phase 1 Activity `product_feature_discovery`) is mandatory: every documented Registry feature must be classified as `required`, `not_required`, or `gap` before Phase 1 can end.
- Gap classification distinguishes three kinds of gap: `configurable-at-deploy`, `requires-customisation`, and `requires-upstream-change`.
- A functional ID encoding pattern is captured per Register with fields: `prefix`, `suffix`, `separator`, `body_kind` (sequential | random | year_seq), and `body_length`.
- The Phase 2 `.gitlab-ci.yml` is generated with `workflow.rules: when: never` (CI intentionally disabled in v0.x; preserved as a hook for future toggling).
- Brownfield implementations trigger a migration sub-track; the Phase 2 `migration_plan_summary` item is informational only in v2.0 and does not affect generated code.

## Terminology introduced

- **Discovery item** — a structured fact the Advisor must establish from the implementer, with mandatory fields Ask, Why, Required, Type, and Impact.
- **Impact** — Discovery item field classifying downstream effect: `code`, `configuration`, `informational`, `deployment`, `migration`.
- **registry_mnemonic** — short lowercase identifier code for the registry; drives Python package names, table prefixes, image names, GitLab project slugs.
- **organisation_mnemonic** — short lowercase identifier for the implementing organisation; prefixes generated Docker image names and Helm chart names.
- **register_mnemonic** — per-Register short identifier; becomes Python module name, ORM class suffix, DB table name.
- **Product Feature Discovery** — the mandatory Phase 1 activity that reviews every documented Registry feature and classifies each as `required`, `not_required`, or `gap`.
- **Gap classification** — the Phase 1 activity that marks each functional requirement and feature as `Supported` or `Gap`, with gap sub-type.
- **Phase Transition Protocol** — the fixed 6-step protocol (report → review → approval → next-phase briefing → readiness check → advance) that gates every phase transition.
- **Build-locally-first** — Phase 2 execution policy: no GitLab side effects until all local checks (compile, build, sandbox, tests) pass.
- **Abort-on-error** — Phase 2 execution policy: any Activity failure stops the phase; no mid-flight resume.
- **extension repo** — the customised Python extension package produced in Phase 2 (`<mnemonic>-extension`).
- **deployment repo** — the customised deployment artefacts produced in Phase 2 (`<mnemonic>-deployment`).
- **Functional ID** — a department-issued programmatic identifier for a Register record, distinct from the national Foundational ID.
- **Foundational ID** — a nationwide identity credential (e.g., AADHAAR, PHILSYS) that the registry can use for identity verification.
- **brownfield** — implementation track involving migration of existing data from a prior system.
- **greenfield** — implementation track starting from fresh data collection.
- **KYC periodicity** — the frequency at which individuals must re-verify themselves against the Foundational ID provider.

## Cross-references

- OpenG2P Registry (the product being deployed)
- Farmer Registry (reference implementation used as the Phase 2 substitution template)
- MOSIP (referenced as an interoperability touchpoint)
- eSignet (OAuth/OIDC integration for Foundational ID verification)
- ODK (optional field-agent enumeration framework)
- Keycloak (identity provider referenced for realm configuration and agent authentication)
- GitLab (CI/CD and container registry hosting for generated artefacts)
- G2P Connect (interoperability standard referenced in the requirements discovery)
- Verifiable Credentials / VC platform (issuance and ingestion subsystem)
- Celery (referenced as the worker for scheduled scoring and notification jobs)

## Notes for synthesis

- The source is truncated after Phase 2 Activity 9 (`generate_test_suite`); Activities 10–15 and all of Phases 3–5 (Sandbox, Pilot, Full Rollout) are missing from the ingested content. Any playbook page covering Phase 3 onward must be sourced from a separate document or a later fetch of this page.
- The Phase 2 Activity list is defined as 15 steps in the prose ("Activities 12–15 publish to GitLab") but only Activities 1–9 appear in full in this source; the remaining activities are not available for citation.
- The document explicitly states Common Pitfalls for Phase 1 is "(none recorded yet)" — this is a live, evolving contract document and may accumulate pitfall entries over time.
- The `existing_system_to_replace` item referenced in Phase 2 Discovery item `migration_plan_summary` does not appear under that name in Phase 1; the closest Phase 1 item is `existing_registry_platform`. This naming inconsistency should be flagged if a playbook page formalises the brownfield sub-track.
- The document conflates two slightly different concepts: the Phase 1 `functional_requirements` list (open-ended catch-all) and the structured Discovery items — both feed the gap analysis but through different paths. Synthesis of a playbook page should preserve this distinction.
