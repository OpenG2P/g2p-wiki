---
title: Registry Release Notes v4.1.0
type: source
slug: >-
  source-gitbook-products-registry-registry-versions-registry-release-notes-v4-1-0
sources:
  - gitbook/products/registry/registry/versions/registry-release-notes-v4.1.0.md
related:
  - entity-farmer-registry
  - entity-iam-service
  - entity-registry-platform
tags:
  - registry
  - release-notes
  - v4.1.0
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: high
source_hash: bbaeb84ea00ddb00fd2f369bab8cce235b8fd6fede631b2b2ee15101514d7334
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/versions/registry-release-notes-v4.1.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-release-notes-v4.1.0.md`, part of the OpenG2P Registry product documentation.

## Summary

Registry v4.1.0 (Helm chart 4.1.0, released 08-May-2026) is a major feature release of the base registry platform, upgrading from v4.0.0. The installation bundles Farmer Registry v1.1.0. Seven significant capabilities were introduced: a redesigned intake-form routing model, a registrant authentication widget, a completion score framework, a domain score computation framework, UI theming, dynamic language/translation support, and a non-blocking audit log middleware. The release restructures how new records enter a register — Intake Forms are now the exclusive INSERT path, while Change Requests are reserved for EDIT operations only.

## Key claims

- Version 4.1.0 ships with Helm chart version 4.1.0; previous version was 4.0.0; release date 08-May-2026.
- Intake Forms are now a separate INSERT route into a register; Change Requests are exclusively the EDIT route — both are parallel but non-overlapping entry paths into a register.
- A new Registrant Authentication widget interacts with IAM-Service to facilitate authentication against an Identity Provider using OIDC.
- Completion Score feature allows per-section weightage configuration and computes both section-level and overall completion scores for a register record.
- Domain Scores framework enables configurable score computation per register (e.g., Poverty Score, PMT Score, Food Security Score).
- Themes feature allows definition of primary/secondary colour schemes and font families, switchable per Registry instance.
- Dynamic Languages feature enables defining new languages and importing translation files in JSON format.
- Audit Log is implemented as a non-blocking intercepting middleware in the Registry API layer, logging all write API requests to a separate Audit Log Service.
- The v4.1.0 installation manifests Farmer Registry v1.1.0 (with farmer domain models defined in the farmer-registry repository).

## Terminology introduced

- **Intake Form** — the INSERT route for all new records into a register; distinct from Change Requests which handle EDITs.
- **Change Request** — the EDIT route for existing register records; no longer handles new record insertion as of v4.1.0.
- **Completion Score** — a computed metric tracking per-section and overall completeness of a register record, with configurable section weightages.
- **Domain Score** — a configurable score computed for a register record representing a domain-specific metric (e.g., Poverty Score, PMT Score).
- **Theme** — a UI configuration object defining primary/secondary colour scheme and font family for a Registry instance.
- **Dynamic Languages** — the capability to add new UI languages via imported JSON translation files at runtime.
- **Audit Log Service** — a separate service that receives non-blocking API call logs from the Registry API middleware for all write operations.
- **Registrant Authentication widget** — a UI widget that integrates with IAM-Service for OIDC-based identity provider authentication.

## Cross-references

- Registry platform (base registry)
- Farmer Registry v1.1.0 (farmer-registry repository)
- IAM-Service (identity and access management, used by the Registrant Authentication widget)
- Audit Log Service (separate service receiving write-operation logs)
- Intake Form design (referenced at `../design/intake-forms/`)
- Registrant Authentication OIDC widget design (referenced at `../design/registrant-authentication-oidc-widget/`)
- Completion Score design (referenced at `../design/completion-score.md`)
- Score Computation Framework design (referenced at `../design/score-computation-framework.md`)
- Registry Themes design (referenced at `../design/registry-themes.md`)
- Dynamic Languages design (referenced at `../design/dynamic-languages.md`)
- Audit Trail for Write Operations design (referenced at `../design/audit-trail-for-write-operations.md`)

## Notes for synthesis

- The routing split (Intake Forms = INSERT, Change Requests = EDIT) is a breaking conceptual change from v4.0.0 and should be reflected in any entity or flow pages describing how records enter a register.
- The Audit Log is described as non-blocking — entity pages should note this characteristic when describing the API layer's observability guarantees.
- Domain Scores and Completion Score are distinct features; synthesis passes should not conflate them — Completion Score is about data completeness, Domain Scores are about domain-specific computed indicators.
- The Farmer Registry v1.1.0 bundling implies a versioning dependency between the base registry platform and domain-specific registry extensions; this relationship warrants a cross-reference in relevant entity pages.
