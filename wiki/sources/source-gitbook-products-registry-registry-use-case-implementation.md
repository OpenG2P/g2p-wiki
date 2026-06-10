---
title: Registry Use-Case Implementation — Advisor Operating Contract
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
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 7b4fe7847fa5879b4c3dc25c537d2492ea07e6ec4193e3a3f391bfeab55d1343
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/use-case-implementation
---
## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md` — the machine-readable operating contract for the OpenG2P Advisor when guiding an implementer through a Registry deployment.

## Summary

This document is the authoritative contract for the OpenG2P Advisor's guided implementation workflow for OpenG2P Registry. It defines five sequential phases — Requirements, Build, Sandbox, Pilot, and Full Rollout — each with a rigid internal structure (Purpose, Enter/Exit criteria, Discovery items, Activities, Gap analysis, Output, Common pitfalls). Every Discovery item has a fixed schema including `Ask`, `Why`, `Required`, `Type`, `Impact`, and optional `Affects`, `Follow-ups`, `Validation`, and `Examples` fields. Phase 1 captures ~80 structured Discovery items spanning project context, registry typology, schema design, identity systems, scoring, workflow, integrations, infrastructure, and volumetrics, and ends with a Requirements Analysis Report. Phase 2 takes the approved Phase 1 spec and runs a linear, abort-on-error, build-locally-first job to produce two GitLab repositories (`<mnemonic>-extension` and `<mnemonic>-deployment`), published Docker images, and a passing local sandbox smoke-test suite. A Phase Transition Protocol governs every phase boundary, requiring explicit implementer approval of each phase report before advancing.

## Key claims

- Implementation follows five phases: Requirements, Build, Sandbox, Pilot, and Full Rollout, each with the same eight-section internal structure.
- Every Discovery item carries an `Impact` field classifying its downstream effect as one of: `code`, `configuration`, `informational`, `deployment`, or `migration`.
- Phase 1 Discovery items are grouped into thematic blocks: project context, registry typology, registers and structure, foundational ID, functional ID, scores, registration channel, documents, workflow, changes/edits, agent support, beneficiary portal, integrations, benefit programs, verifiable credentials, cards, notifications, greenfield vs brownfield, open-ended functional requirements, infrastructure, technology operations, and volumetrics.
- Phase 2 runs as one linear, abort-on-error, build-locally-first job: Activities 1–12 execute entirely on the advisor host before any GitLab push; Activities 13–16 publish to GitLab only after all local checks pass.
- Phase 2 produces two GitLab repos under `OpenG2P/g2p-advisor/<gitlab_user_handle>/`: `<registry_mnemonic>-extension` (customised Python/ORM/service code) and `<registry_mnemonic>-deployment` (Dockerfiles, Helm wrapper chart, sandbox compose file).
- Code generation for Phase 2 uses the Farmer Registry as the reference clone/substitution surface; the advisor never edits Farmer Registry itself.
- Phase 2 Activity 5 (`review_extension_code`) is a structured second-pass LLM review that classifies findings as `critical` (abort) or `warning` (proceed); Activity 6 (`compile_extension`) runs `python -m py_compile` over every generated `.py` file.
- The Phase Transition Protocol requires explicit implementer approval of each phase report before advancing to the next phase.
- `registry_mnemonic` must be lowercase letters and hyphens only, no whitespace, must not include the word `registry`, 3–30 characters; `organisation_mnemonic` must be 2–15 characters, lowercase letters, digits, and hyphens.
- Phase 1 Gap analysis requires every feature documented for OpenG2P Registry to be classified as `required`, `not_required`, or `gap` before the phase can end.
- Phase 1 Output is a Requirements Analysis Report with five sections: project context, discovered facts, requirements vs OpenG2P mapping, gaps summary, and resource requirements.
- Brownfield discovery items (`existing_data`, `existing_data_form`, `existing_registry_platform`, etc.) gate a separate migration sub-track in later phases.
- The generated `.gitlab-ci.yml` is deliberately disabled in v0.x (`workflow.rules: when: never`) because builds happen locally; the file is preserved as a hook for future enabling.

## Terminology introduced

- **Discovery item** — a structured fact-gathering unit with fields: `Ask`, `Why`, `Required`, `Type`, `Impact`, and optionally `Affects`, `Follow-ups`, `Validation`, `Examples`.
- **Impact** — classification of a Discovery item's downstream effect: `code`, `configuration`, `informational`, `deployment`, or `migration`.
- **Phase Transition Protocol** — the fixed five-step boundary protocol requiring report review, corrections, explicit approval, next-phase briefing, and confirmation before advancing.
- **organisation_mnemonic** — short identifier (2–15 chars) used as the leading segment of Docker image names and Helm chart names.
- **registry_mnemonic** — short identifier (3–30 chars) driving Python package names, table prefixes, image names, and GitLab project slugs.
- **register_mnemonics** — per-Register/Table short codes becoming ORM class suffixes, database table names (`g2p_register_<mnemonic>s`), and service path components.
- **build-locally-first** — policy that all code generation, compilation, sandbox bring-up, and smoke tests happen on the advisor host before any GitLab push.
- **abort-on-error** — policy that if any Activity fails, no subsequent Activity starts and no GitLab side effects occur.
- **Product Feature Discovery** — mandatory activity in Phase 1 that classifies every documented OpenG2P Registry feature as `required`, `not_required`, or `gap`.
- **gap_classification** — Phase 1 activity mapping each requirement and feature to `Supported` (with evidence) or `Gap` (configurable, requires-customisation, or requires-upstream-change).
- **greenfield / brownfield** — classification of whether the implementation starts from fresh data collection or must import existing data.

## Cross-references

- OpenG2P Registry (staff portal, partner API, celery worker, staff portal UI)
- Farmer Registry (used as the Phase 2 reference/substitution surface)
- MOSIP / eSignet (OAuth/OIDC integration for foundational ID verification)
- Keycloak (realm configuration for staff, agent, and beneficiary portal access)
- GitLab Container Registry (publishing Docker images)
- ODK (open-source form framework for field agent enumeration)
- G2P Connect (interoperability standard referenced in discovery)
- Verifiable Credentials / VC platform (issuance and ingestion subsystems)
- DCI sync-search protocol (mentioned in related registry API context)

## Notes for synthesis

- The document is explicitly described as "structured for machine consumption" — the rigid schema is intentional and should be preserved exactly in any playbook page derived from it.
- Phase 2 content is truncated in the source at Activity 8 (`compile_deployment`); Activities 9–16 and Phases 3–5 are not present in this source file. Any playbook page must note this gap and mark those sections `confidence: needs-review` or omit them pending a complete source.
- The `Impact` field on Discovery items is a richer classification than a simple required/optional flag and is central to how the advisor routes answers to downstream phases — synthesis passes should preserve this field explicitly.
- Phase 2's idempotency guarantee (re-running rewrites workspace + force-pushes to GitLab) is a non-obvious operational property worth surfacing in entity or concept pages about the advisor build workflow.
- No common pitfalls are recorded yet for either Phase 1 or Phase 2; the field exists and is intentionally empty pending evidence from real implementations.
