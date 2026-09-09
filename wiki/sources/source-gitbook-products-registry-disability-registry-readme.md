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
  - spdci
  - standards
  - uncrpd
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: a5897c0c886cbe0070e45a21ebec5411316fcd6b683d5a75c28c01cefd54f11e
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/disability-registry'
---
## Origin

GitBook source at `gitbook/products/registry/disability-registry/README.md`, mirroring the OpenG2P Disability Registry product overview from `github.com/OpenG2P/disability-registry`.

## Summary

The OpenG2P Disability Registry is a manifestation of the OpenG2P Registry Platform extended with disability-specific domain objects. It maintains an authoritative government record of persons with disability — their identity, assessed impairments, support needs, and what support they actually receive — with the primary purpose of quantifying the gap between needed and received support. The data model is aligned to SPDCI Disability Registry data objects (DO.DR.01–10) and uses international vocabularies (Washington Group scale, WHO Priority Assistive Products List) so records are country-agnostic and interoperable. The registry tracks five categories of support (human assistance, assistive technology, medical care, housing support, animal assistance), each carrying a needed/received status; the difference between those counts is the unmet-need figure the system exists to produce. Access requirements — communication needs, preferred contact method, legal capacity — are stored as structured data so downstream services can act on them, not merely note them.

## Key claims

- The registry subject is always an individual person with a disability; there is no household or group register by design, because the key relationships (guardians, caregivers, emergency contacts) often fall outside the household.
- Every support record carries a status of *needed* or *received*; the unmet-need count (needed minus received) is a first-class field on the person record, enabling instant aggregate queries.
- The triage score weights unmet need heavily over clinical severity, and is explicitly labelled a caseload-ordering aid, not an eligibility gate.
- The data model maps directly to SPDCI DO.DR.01–10; DO.DR.05 (`DisabilitySupport`) is a container grouping, not a database table — it is reassembled at share time.
- No country name, administrative level name, or national programme name is hard-coded; geography comes from the environment's Master Data Service; code lists are replaceable via country packs.
- Communication needs (sign language, braille, captioning, tactile signing, etc.) are stored as a multi-valued field because they co-occur.
- Legal capacity is recorded following UNCRPD Article 12 with at most one legal guardian and one primary caregiver enforced per record.
- The system's users are government staff; persons with disability are subjects of records, not users of the software.
- The registry is the worked example for building a single-subject (non-household) registry on the OpenG2P Registry Platform.

## Terminology introduced

- **PersonWithDisability** — the master register (type `REGISTER`); one row per person, carries assessed status, certificate dates, living situation, transport needs, legal capacity, and communication needs.
- **Support gap / unmet need** — the difference between support records marked *needed* and those marked *received*; the headline measure the registry exists to produce.
- **Triage score / support-need score** — a computed score weighting unmet-need count most heavily; used to order a caseload for outreach, not as an eligibility criterion.
- **Related persons** — a supporting table recording family, guardians, caregivers, and emergency contacts with explicit role flags, replacing a household roster.
- **Country pack** — a configuration bundle that supplies geography hierarchy and local code-list overrides, keeping the core image country-agnostic.
- **SPDCI Disability Registry data objects (DO.DR.01–10)** — the SPDCI standard objects the data model is aligned to, enabling DCI-protocol record sharing without translation.
- **Washington Group functional-difficulty scale** — the international vocabulary used for impairment level.
- **WHO Priority Assistive Products List** — the international vocabulary used for assistive technology items.

## Cross-references

- OpenG2P Registry Platform — the base platform this product extends.
- SPDCI DCI standards — specifically the Disability Registry data objects DO.DR.01–10.
- WHO Global report on health equity for persons with disabilities — cited as operational motivation.
- UNCRPD Article 31 — cited as the legal obligation to collect disability data.
- UNCRPD Article 12 — the basis for how legal capacity is recorded.
- Master Data Service — supplies country-specific geography and code lists.
- Partner API — the channel through which other entitled systems query the registry.
- Superset dashboards — seven dashboards and an Insights map surface mentioned for reporting.
- OpenG2P Registry Platform features — approval workflows, consent-aware sharing, audit, RBAC, deduplication, version history, dynamic UI.

## Notes for synthesis

- The explicit warning that the triage score must not be used as an eligibility gate is a significant design-intent claim worth surfacing in any entity or concept page about the disability registry or scoring.
- The data model section provides a clean table of all ten data objects (nine tables plus one virtual container), which maps well to a data-model section in a future entity page.
- DO.DR.05 having no backing table is a non-obvious modelling choice that should be noted in any entity page describing the data model.
- The registry is positioned as the canonical reference implementation for single-subject (non-household) registries on the platform — relevant for a concept page on registry types or a playbook for building custom registries.
