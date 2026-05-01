---
title: "Use Case Implementation — OpenG2P Registry Advisor Contract"
type: source
slug: source-gitbook-use-case-implementation
sources: [gitbook/products/registry/registry/use-case-implementation.md]
related: []
tags: [registry, implementation, playbook, advisor, discovery]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/use-case-implementation.md`, documenting the OpenG2P Advisor's operating contract for walking an implementer through deploying OpenG2P Registry.

## Summary

This source defines the machine-consumable operating contract that governs how the OpenG2P Advisor guides implementers through a Registry deployment. It specifies five sequential phases — Requirements, Build, Sandbox, Pilot, and Full Rollout — each with a rigid internal structure: Purpose, Enter/Exit criteria, Discovery items, Activities, References, Gap analysis, Output, and Common pitfalls. Phases 1 and 2 are fully specified; Phases 3–5 contain stubs with purpose statements and enter criteria only. A Phase Transition Protocol governs how the advisor moves between phases, requiring explicit implementer approval of each phase report before proceeding. Every Discovery item follows a fixed schema with Ask, Why, Required, Type, and optional Affects, Follow-ups, Validation, and Examples fields.

## Key claims

- A Registry implementation proceeds through exactly five phases: Requirements, Build, Sandbox, Pilot, Full Rollout.
- Every phase has eight internal sections: Purpose, Enter/Exit, Discovery items, Activities, References, Gap analysis, Output, Common pitfalls.
- The Phase Transition Protocol requires explicit implementer approval of each phase report before advancing.
- Phase 1 (Requirements Analysis) exit criterion is an approved Requirements Analysis Report.
- Phase 1 collects thirteen Discovery items: country, implementing_organisation, registry_purpose, use_case_detail, registration_channel, required_documents, existing_data, functional_requirements, sandbox_on_cloud, production_infrastructure, record_scale, identifier_types, interoperability_requirements.
- Phase 1 includes a mandatory Product Feature Discovery activity that must classify every documented Registry feature as `required`, `not_required`, or `gap` before the phase can end.
- Phase 1 gap classification uses three dispositions: `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- Phase 1 output is a Requirements Analysis Report with five sections: project context, discovered facts, requirements vs OpenG2P mapping, gaps summary, and resource requirements.
- Phase 2 (Build) requires six Discovery items: registry_name, registry_mnemonic, registers, register_columns, database_constraints, functional_id_length.
- The registry_mnemonic must be lowercase letters and hyphens only, no whitespace, and must not include the word "registry".
- Phase 2 build produces three Docker images: staff-portal-api, partner-api, celery.
- Phase 2 activities involve cloning the registry extensions repository and registry docker repository, copying and customising extension folders and build descriptors, building images, and committing code.
- Phase 2 output is a Build Report covering registry configuration summary, modifications made, Docker images built, and git commit ID.
- Phases 3, 4, and 5 have purposes and enter criteria defined but all other sections are stubs marked "to be added".
- Gap classification relies on explicit evidence from the knowledge base; items without explicit support are marked Gap regardless of how obvious the support might seem.

## Terminology introduced

- **Registry mnemonic** — a short lowercase-hyphen identifier used in filenames, image names, service names, and URLs; must not include the word "registry".
- **Product Feature Discovery** — the mandatory Phase 1 activity in which the advisor surfaces every documented Registry feature not raised by the implementer and classifies each.
- **Gap** — a required feature not explicitly supported in the OpenG2P knowledge base; classified further as `configurable-at-deploy`, `requires-customisation`, or `requires-upstream-change`.
- **Phase Transition Protocol** — the fixed handoff procedure between phases: inform, allow revision, obtain approval, preview next phase, confirm readiness, advance.
- **Discovery item** — a structured fact-gathering question with fields Ask, Why, Required, Type, and optional Affects, Follow-ups, Validation, Examples.
- **registry_purpose** — enum distinguishing `specific-programme` registries from `general-purpose` registries; drives feature set surfaced in Phase 1.
- **existing_data** — enum distinguishing `greenfield` (fresh collection) from `brownfield` (existing data to import); brownfield triggers a data-migration sub-track.
- **registry extensions repository** — the source repository containing the reference farmer-extension folder that is copied and customised per deployment.
- **registry docker repository** — the repository containing service folders (staff-portal-api, partner-api, celery) and build descriptors.
- **registry build-contract page** — a separate reference page documenting the formal contract for build-time customisation: source paths, target paths, and replacement rules.

## Cross-references

- OpenG2P Registry (the product being deployed)
- OpenG2P Advisor (the system that consumes this contract)
- MOSIP (referenced as an identifier scheme and integration touchpoint)
- G2P Connect (referenced as an interoperability standard)
- Farmer Registry (referenced as a worked example and source of the reference extension folder)
- National Social Registry (referenced as a worked example)
- Registry extensions repository
- Registry docker repository
- Registry build-contract page

## Notes for synthesis

- Phases 3 (Sandbox), 4 (Pilot), and 5 (Full Rollout) are explicitly incomplete stubs — any entity or playbook pages derived from this source should flag these phases as underdefined and set confidence to `needs-review` for those sections.
- The source references a "registry build-contract page" as the authoritative document for build-time customisation mechanics, but that page is not present in this source; synthesised entity pages should note this dependency and not invent its contents.
- The source is written as a machine-consumption contract, not a human narrative; synthesis passes should treat its structure as normative rather than descriptive.
- The distinction between `configurable-at-deploy` and `requires-customisation` gaps is load-bearing for Phase 2 scoping; concept or comparison pages on customisation should preserve this distinction.
- The ordering constraint in Phase 2 docker_descriptor_customisation (dependency line replacement before image name replacement; all copies before replacements; all replacements before builds) is a precise sequencing rule that entity pages covering the build process should reflect exactly.
