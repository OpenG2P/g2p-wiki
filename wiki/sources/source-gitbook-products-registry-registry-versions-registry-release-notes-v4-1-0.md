---
title: Registry Release Notes v4.1.0
type: source
slug: >-
  source-gitbook-products-registry-registry-versions-registry-release-notes-v4-1-0
sources:
  - gitbook/products/registry/registry/versions/registry-release-notes-v4.1.0.md
related: []
tags:
  - registry
  - release-notes
  - v4.1.0
  - changelog
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_hash: bbaeb84ea00ddb00fd2f369bab8cce235b8fd6fede631b2b2ee15101514d7334
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/versions/registry-release-notes-v4.1.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-release-notes-v4.1.0.md`, part of the OpenG2P Registry product documentation.

## Summary

Release 4.1.0 of the base Registry platform, published 08-May-2026, ships alongside Helm Chart version 4.1.0 and bundles the Farmer Registry v1.1.0 domain models. The release introduces seven major features: a redesigned intake-form routing model, registrant authentication via OIDC, completion scoring, domain score computation, UI theming, dynamic language support, and a non-blocking audit log middleware. The primary architectural change separates Intake Forms (INSERT route for new records) from Change Requests (EDIT route for existing records), making them parallel entry paths into a Register.

## Key claims

- Registry platform version 4.1.0 was released on 08-May-2026, upgrading from version 4.0.0.
- Helm Chart version is 4.1.0, co-versioned with the platform release.
- The 4.1.0 installation includes the Farmer Registry v1.1.0 (domain models defined in the farmer-registry repository).
- Intake Forms are now the exclusive INSERT route for new register records; Change Requests are reserved for the EDIT route — these are now parallel, not overlapping, routes.
- A new Registrant Authentication widget interacts with IAM-Service to authenticate registrants against an Identity Provider using OIDC.
- Completion Score allows per-section weightage configuration and computes section-level and overall completion scores for each register record.
- Domain Scores (e.g. Poverty Score, PMT Score, Food Security Score) can now be configured per register using a score computation framework.
- Themes allow configuration of primary colour scheme, secondary colour scheme, and font family at the Registry instance level, with the ability to switch themes.
- Dynamic Languages allow new languages to be defined and translation files (JSON format) to be imported.
- All API write requests are now logged to a separate Audit Log Service via a non-blocking intercepting middleware in the Registry API layer.

## Terminology introduced

- **Intake Form** — the designated INSERT route for creating new records in a Register, distinct from Change Requests.
- **Change Request** — the designated EDIT route for modifying existing records in a Register; no longer handles new record creation.
- **Completion Score** — a per-section and overall weighted score tracking data completeness for a register record.
- **Domain Score** — a computed score (e.g. Poverty Score, PMT Score) configured per register using the score computation framework.
- **Registrant Authentication** — an OIDC widget enabling registrant identity verification against an external Identity Provider via IAM-Service.
- **Theme** — a UI configuration defining primary colour, secondary colour, and font family for a Registry instance.
- **Dynamic Language** — a language definition plus importable JSON translation file added at runtime to the Registry.
- **Audit Log Service** — a separate service that receives non-blocking API request logs from a middleware interceptor in the Registry API layer.

## Cross-references

- Registry platform (base registry)
- Farmer Registry v1.1.0
- IAM-Service (identity and access management, OIDC integration)
- Audit Log Service
- Score Computation Framework
- Intake Forms design
- Change Requests design
- Registrant Authentication / OIDC widget design
- Registry Themes design
- Dynamic Languages design

## Notes for synthesis

- The separation of Intake Forms (INSERT) and Change Requests (EDIT) into parallel routes is a significant architectural change from prior versions and should be reflected in any entity page covering the Registry's data ingestion model.
- The Audit Log Service is referenced as a separate service — it is unclear from this source whether it is a new standalone service or a pre-existing one now wired in; entity synthesis should check for a corresponding repo or service definition.
- Domain Score and Completion Score are distinct features (one is about data completeness, the other about domain-specific computed scores); synthesis passes should not conflate them.
- The release bundles Farmer Registry v1.1.0 implicitly — the relationship between the base Registry platform release and vertical domain registries (Farmer Registry) installed on top of it is not fully explained in this source alone.
