---
title: Registry Release Notes v4.0.0
type: source
slug: >-
  source-gitbook-products-registry-registry-versions-registry-release-notes-v4-0-0
sources:
  - gitbook/products/registry/registry/versions/registry-release-notes-v4.0.0.md
related:
  - concept-functional-id-generation
  - entity-farmer-registry
  - entity-openg2p-registry-gen2-deployment
tags:
  - registry
  - release-notes
  - gen2
  - farmer-registry
  - v4
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: fb6f61545f3ed7875ba588e2db7e84a0270b8cff41c19ad37cb275e4c89ca041
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/versions/registry-release-notes-v4.0.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-release-notes-v4.0.0.md`, part of the OpenG2P Registry product documentation.

## Summary

Registry v4.0.0, released 17 April 2026, is the first release of the Gen 2 Registry platform and introduces domain agnosticism as its core architectural principle — the core platform is domain-neutral, and domain-specific behaviour is layered on entirely through an extension framework. The Farmer Registry ships as the first reference domain manifestation, implementing Farmer DCI Standards in its ingestion and outgestion pipelines. The release bundles functional ID generation via the OpenG2P ID Generator, OIDC/OAuth multi-provider authentication via the OpenG2P IAM Service, a centralised change-request infrastructure for all write operations, and immutable version history linked to originating change requests. Background processing (ingestion, outgestion, deduplication, computation) runs via Celery Workers and Beat, and sensitive fields are protected with envelope encryption (AES + KMS). This release is architecturally incompatible with Gen 1 Registry (3.x and earlier).

## Key claims

- v4.0.0 is the first release of Registry Gen 2; there is no previous version to upgrade from and no compatibility with Gen 1 (3.x).
- The platform's core registry is domain-agnostic; all domain-specific models (e.g., farmer) are defined in a separate extensions repository without modifying core code.
- Functional ID generation is decoupled from the platform and delegated to the OpenG2P ID Generator service, configurable per Register.
- Authentication uses OIDC/OAuth via the OpenG2P IAM Service with Keycloak as the default provider; RBAC roles and permissions are defined at the platform level.
- All write operations flow through a centralised change-request infrastructure that enforces verification and approval before persisting.
- Every register change is stored as a version snapshot, linked to its originating change request, enabling full audit traceability.
- Asynchronous task processing (background ingestion, outgestion, deduplication, computation) is handled by Celery Workers and Beat.
- Sensitive fields are protected using envelope encryption (AES + KMS at rest).
- The Farmer Registry implements the Farmer DCI Standards (spdci.org) in its ingestion and outgestion pipelines.
- Helm chart version matches the product version: 4.0.0, hosted in the `openg2p-registry-gen2-deployment` repository at tag `v4.0.0`.
- Non-functional requirements (security and performance testing) are documented in a dedicated developer-zone document.

## Terminology introduced

- **Registry Gen 2** — the new domain-agnostic registry platform introduced in v4.0.0, superseding Gen 1 (3.x).
- **Domain agnosticism** — architectural principle whereby the core registry platform carries no domain-specific models; all domain logic is delivered via extensions.
- **Farmer Registry** — the first domain manifestation of Registry Gen 2, implementing farmer-specific models via the extension framework.
- **Extensions repository** — the separate repository where domain-specific models (e.g., farmer domain models) are defined without touching core platform code.
- **Change Request Infrastructure** — the centralised mechanism through which all write operations flow, enforcing verification and approval before data is persisted.
- **Version History** — immutable snapshots of register state created on every change, linked to the originating change request for traceability.
- **Envelope encryption** — AES + KMS encryption at rest applied to sensitive fields.
- **Farmer DCI Standards** — the SPDCI Farmers Registry interoperability standard implemented in the Farmer Registry's ingestion and outgestion pipelines.

## Cross-references

- OpenG2P Registry Gen 2 platform (core)
- Farmer Registry (domain manifestation)
- OpenG2P ID Generator service (functional ID generation)
- OpenG2P IAM Service with Keycloak (multi-provider authentication)
- Celery Workers and Beat (async task processing)
- Metadata-Driven Extensibility feature
- Change Management and Approval Workflow feature
- Audit Trail for Write Operations design
- Encryption at Rest design
- Ingestion Pipeline design
- Helm Chart 4.x deployment documentation
- Organization of Codebase (developer zone)
- Non-Functional Requirements (security and performance testing) document
- SPDCI Farmer DCI Standards

## Notes for synthesis

- This is the first and only v4.x release note available; the "Previous Version" field is explicitly blank, so no migration path from Gen 1 exists.
- The testing artefact is a Google Spreadsheet (`1bnKFyO0DAi2M9Mvath17TUAAGKOaEi_-K_v9VGgI-iw`); the release notes embed it via an iframe but no summary of test outcomes is given — a gap for quality assurance synthesis.
- Known issues are tracked in Jira (label `Reg_tagged_4.0.0`) rather than in documentation; the wiki cannot reproduce the live issue list.
- The release note links to sub-pages (features, design, developer-zone) that are separate gitbook documents; those pages carry the detailed specifications and should be synthesised independently.
