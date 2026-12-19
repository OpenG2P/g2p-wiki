---
title: Master Data Service (Catalogue) — README
type: source
slug: source-gitbook-platform-platform-services-master-data-service-readme
sources:
  - gitbook/platform/platform-services/master-data-service/README.md
related: []
tags:
  - master-data
  - catalogue
  - reference-data
  - platform-services
  - versioning
  - change-control
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: a9dca608cdb06e36398e01456907d085531582629760c7f326db4c46e3be169d
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/README.md` — the top-level README for the Master Data Service (MDS), OpenG2P's platform-level catalogue of reference data.

## Summary

The Master Data Service (MDS) is OpenG2P's single governed home for country-level reference data: datasets (genders, education levels, benefit types, crops, etc.) and administrative geography. It enforces maker-checker change control so every edit is approved before publication, retains every published version so consumers can pin or audit which version they used, and broadcasts changes via a change feed. MDS is sector-generic and deployed once per country; a second country requires a second deployment so that registry images remain country-neutral. An opt-in public catalogue exposes marked datasets anonymously with DCAT and SKOS representations.

## Key claims

- MDS is the single authoritative home for a country's reference data; no other service owns this data.
- Every dataset and geography object carries numbered versions; consumers can read the latest, pin a specific version, or read as of a date.
- Changes follow a draft → submit → approve (maker-checker) workflow, optionally routed through the Approval Workflow Engine (AWE).
- Entry codes and P-codes are immutable once published; a recode is modelled as a retire-plus-add, never an update.
- Entries are retired, never deleted.
- Effective dates allow a version to be approved now and activated on a future date.
- Geography supports splits, merges, and renames as first-class change events, with a crosswalk mapping old P-codes to new units.
- Every change and every API call is sent to the Audit Manager.
- Staff-member access rules (e.g., which geography units a person sees) are enforced via IAM per-staff-member rules.
- MDS exposes a Staff API (for registries and internal services) and an opt-in Public API (for open-data portals); public datasets carry an explicit data licence.
- All data originates from a country pack; MDS holds no partner records and no registry records.
- MDS ships inside the `commons-services` Helm chart.
- One deployment per country is a hard architectural constraint — registry images are designed to stay country-neutral.

## Terminology introduced

- **Master Data Service (MDS)** — OpenG2P's platform-level catalogue of reference data; also called "the catalogue."
- **Catalogue** — the governed, versioned home of a country's reference data.
- **Country pack** — the seed dataset that bootstraps a deployment of MDS with one country's reference data.
- **Entry code** — an immutable identifier for a catalogue entry, fixed at the time of first publication.
- **P-code** — an immutable geographic identifier, fixed at first publication; equivalent to entry code for geography.
- **Maker-checker** — the two-person approval pattern enforced by MDS change control.
- **Change feed** — an ordered log of every MDS change; new and effective versions are pushed to subscribers.
- **Effective date** — a future activation date that can be attached to an approved version.
- **Recode** — the operation of changing an entry code, expressed as a retire of the old code and an add of the new one.
- **Crosswalk** — a mapping from retired geographic P-codes to their successor units, generated when geography boundaries change.
- **Public catalogue** — the opt-in, anonymous-read surface of MDS, with DCAT and SKOS representations and per-dataset data licences.
- **Release** — a named snapshot that pins a set of dataset/geography versions together.

## Cross-references

- Partner Management (MDS explicitly holds no partner records; Partner Management is a separate service)
- Approval Workflow Engine (AWE) — optional integration for change-control routing
- Audit Manager — receives every change event and API call log from MDS
- IAM — enforces per-staff-member access rules and authentication
- PostgreSQL — backing data store
- Object store — optional, referenced in the deployment diagram
- `commons-services` Helm chart — the deployment vehicle for MDS
- Country Packs — the data seeding mechanism for a fresh MDS deployment
- Registries — primary internal consumers of MDS reference data

## Notes for synthesis

- The "one deployment per country" constraint is architecturally significant for multi-country deployments and should be surfaced in any entity page for MDS.
- The immutability of entry codes and P-codes is a strong invariant that entity and concept pages about data governance should capture.
- The relationship between MDS and Country Packs (packs are the only data-entry path) is a non-obvious constraint that synthesis should propagate.
- The Staff API vs Public API split, and the per-staff-member IAM access rules, suggest a nuanced permission model worth capturing in an entity page.
- MDS is described as sector-generic (social protection, agriculture, health); synthesis should avoid framing it as social-protection-only.
