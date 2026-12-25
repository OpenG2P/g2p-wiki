---
title: Disability Registry — README
type: source
slug: source-gitbook-products-registry-disability-registry-readme
sources:
  - gitbook/products/registry/disability-registry/README.md
related: []
tags:
  - disability
  - registry
  - social-protection
  - standards
  - spdci
  - uncrpd
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 266a4a20ccef2679455da416071039ec6827bb7e9a12e5f938b15a1ecea2f946
source_urls:
  - https://docs.openg2p.org/products/registry/disability-registry
---
## Origin

GitBook documentation page at `gitbook/products/registry/disability-registry/README.md`, part of the OpenG2P documentation under Products → Registry → Disability Registry.

## Summary

The OpenG2P Disability Registry is a country-agnostic administrative system for governments to record persons with disability — their identity, impairments, support needs, and what support they currently receive. It is built as the OpenG2P Registry Platform with disability-specific extensions, modelled on SPDCI Disability Registry data objects (DO.DR.01–10), and uses international vocabularies (Washington Group scale, WHO Priority Assistive Products List, ICF-based groupings). Its defining structural feature is a single-subject register (`PersonWithDisability`) with eight supporting tables and no household/group register, by deliberate design. The registry's central output is unmet support need: every support record carries a need/received status and the gap between the two drives a triage score. Access requirements (communication needs, contact preferences, legal capacity) are recorded as structured, multi-valued data so downstream departments can serve people accessibly.

## Key claims

- Approximately 1.3 billion people (16% of world population) live with a significant disability; they are consistently under-enrolled in programmes meant for them.
- UNCRPD Article 31 sets the obligation to collect disability data for social protection purposes.
- The Disability Registry is the OpenG2P Registry Platform plus disability-specific extensions — not a standalone product.
- There is exactly one register (`PersonWithDisability`); there is no household or group register, because the relationships that matter in a disability case (guardians, caregivers, emergency contacts) frequently are not co-residents.
- Each support table carries a need/received status; the gap between need and provision is the primary metric the registry exists to produce.
- A person-level unmet-need count is computed so "how many people have an unmet need" is answered without joining across five support tables.
- The triage/support-need score is explicitly described as a caseload-ordering aid, not an eligibility gate; using it as a gate is called out as a risk.
- The data model maps one-to-one to SPDCI DO.DR.01–10; DO.DR.05 (`DisabilitySupport`) is a grouping object with no backing table, reassembled at share time.
- Nothing in the registry names a country, administrative level, or national programme; geography and code lists come from an environment-specific Master Data Service.
- Communication needs are multi-valued (not single-choice) because co-occurring needs (e.g. tactile signing and large print for a deafblind person) are the norm.
- Legal capacity follows UNCRPD Article 12; at most one legal guardian and one primary caregiver are enforced.
- The source code is at [`github.com/OpenG2P/disability-registry`](https://github.com/OpenG2P/disability-registry).

## Terminology introduced

- **PersonWithDisability** — the single master register in the data model; the subject is always an individual, never a household.
- **Support gap / unmet need** — the difference between support *needed* and support *received*; the primary metric the registry produces.
- **Support-need triage score** — a computed score weighting unmet needs most heavily; used to order a caseload, explicitly not an eligibility rule.
- **Related persons** — people linked to the registrant by role (guardian, caregiver, emergency contact), regardless of whether they share a household.
- **Programme enrolments** — a table recording other programmes the person already benefits from, stored on the disability record.
- **Country pack** — an environment-specific configuration bundle that supplies geography hierarchy and code-list overrides to make the same image work in any country.
- **Washington Group scale** — international functional-difficulty scale used for impairment level.
- **WHO Priority Assistive Products List** — international vocabulary used for assistive technology records.
- **SPDCI Disability Registry data objects (DO.DR.01–10)** — the data standard the model aligns to, enabling DCI-compliant record sharing without re-coding.

## Cross-references

- OpenG2P Registry Platform (the base product this extends)
- OpenG2P Registry Features (approval workflows, consent-aware sharing, RBAC, deduplication, version history, dynamic UI)
- SPDCI / DCI standards (DO.DR.01–10 Disability Registry data objects)
- Master Data Service (supplies geography and code lists)
- Partner API (the interface through which other authorised systems query the registry)
- Building a Registry developer guide (this is cited as the worked example to follow for single-subject registries)
- Customisation guide (`customisation.md` sibling page)

## Notes for synthesis

- The entity page for the Disability Registry should note the deliberate absence of a household register and explain the rationale (caregiver/guardian relationships cross household boundaries).
- The triage score's explicit non-eligibility status is a business-rule nuance worth surfacing in both the entity page and any concept page about eligibility.
- DO.DR.05 (`DisabilitySupport`) being a grouping-only object with no backing table is a non-obvious implementation detail that entity synthesis should capture.
- The "country pack" mechanism for geography and code lists overlaps with how the base Registry Platform handles localisation; synthesis should check whether this is a disability-registry-specific concept or a platform-wide one and avoid duplicating it.
- The source does not describe the API surface or deployment shape; those details need to come from the repository itself ([`github.com/OpenG2P/disability-registry`](https://github.com/OpenG2P/disability-registry)).
