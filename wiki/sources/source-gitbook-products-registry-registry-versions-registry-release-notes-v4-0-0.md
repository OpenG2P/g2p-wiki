---
title: Registry Release Notes - v4.0.0
type: source
slug: >-
  source-gitbook-products-registry-registry-versions-registry-release-notes-v4-0-0
sources:
  - gitbook/products/registry/registry/versions/registry-release-notes-v4.0.0.md
related: []
tags:
  - registry
  - release-notes
  - gen2
  - farmer-registry
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 9725dd861d87876284f279a99162fa4fc6c941437839ab108e11e2dd97089a03
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/versions/registry-release-notes-v4.0.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-release-notes-v4.0.0.md`, part of the OpenG2P Registry product documentation; describes the v4.0.0 release dated 17-Apr-2026 with Helm Chart version 4.0.0.

## Summary

Registry v4.0.0 is the first release of the Gen 2 Registry platform, built around domain agnosticism as its central architectural principle: the core platform carries no domain-specific models, and all domain logic is delivered through an extension framework. The Farmer Registry ships as the first reference domain manifestation, implemented entirely via extensions without touching core code. The release bundles nine major capabilities — functional ID generation via a decoupled ID Generator service, OIDC/OAuth multi-provider authentication via the IAM Service, a centralised change-request workflow governing all write operations, per-change version snapshots for audit traceability, Celery-based async task processing for ingestion/outgestion/deduplication, envelope encryption (AES + KMS) for sensitive fields, and comprehensive verification and audit logging. This release is a clean break: Gen 2 is explicitly incompatible with Gen 1 Registry (3.x and earlier).

## Key claims

- v4.0.0 is the inaugural release of the Registry Gen 2 platform; there is no previous version.
- The core registry is domain-neutral; domain-specific registries are implemented as extensions without modifying core platform code.
- The Farmer Registry is the first domain manifestation and reference implementation of the extension architecture.
- Functional ID generation is decoupled and delegated to the OpenG2P ID Generator, configurable per Register.
- All write operations flow through a centralised change-request infrastructure with verification and approval steps.
- Every register change is logged as a versioned snapshot linked to its originating change request.
- Background tasks (ingestion, outgestion, deduplication, computation) run on Celery Workers and Beat.
- Sensitive fields are protected by envelope encryption using AES + KMS.
- The Farmer Registry implements the Farmer DCI Standards (SPDCI) in its ingestion and outgestion pipelines.
- Gen 2 is NOT compatible with Gen 1 Registry (3.x and before) — this is a complete new architecture.
- Authentication integrates via OIDC/OAuth through the OpenG2P IAM Service, shipping with Keycloak support.

## Terminology introduced

- **Registry Gen 2** — the new domain-agnostic registry platform; distinct from Gen 1 (Social Registry, ≤3.x).
- **Domain agnosticism** — architectural principle that the core registry carries no domain-specific models; all domain logic lives in extensions.
- **Extension framework** — the mechanism by which domain-specific registries (e.g., Farmer Registry) are built on top of the core platform.
- **Farmer Registry** — first reference domain implementation built using the extension framework.
- **Change Request Infrastructure** — centralised workflow that all write operations pass through, with verification and approval steps.
- **Version History** — per-change snapshot log linked to originating change requests, providing audit traceability.
- **Envelope encryption** — AES + KMS encryption pattern applied to sensitive fields at rest.
- **Farmer DCI Standards** — SPDCI interoperability standards implemented in the Farmer Registry ingestion/outgestion pipelines.

## Cross-references

- OpenG2P Registry Gen 2 (core platform, this release)
- Farmer Registry (first domain extension manifestation)
- OpenG2P ID Generator (decoupled functional ID generation service)
- OpenG2P IAM Service (OIDC/OAuth authentication provider, Keycloak)
- Celery Workers and Beat (async task processing runtime)
- SPDCI Farmer DCI Standards (interoperability standard implemented in pipelines)
- OpenG2P Registry Gen 1 / Social Registry (predecessor; explicitly incompatible)

## Notes for synthesis

- The release explicitly marks a hard architectural break from Gen 1; entity pages for the registry platform should reflect that Gen 1 and Gen 2 co-exist in the documentation but are separate products with no migration path described here.
- The Farmer Registry is described as a "manifestation" built purely via extensions — useful signal that the extension pattern is considered stable and production-ready at this release.
- Interoperability (Farmer DCI Standards) is scoped to the Farmer Registry extension, not to the core platform — the core is standard-agnostic by design.
- Known issues are tracked externally in Jira (label `Reg_tagged_4.0.0`); no specific bugs are enumerated in this source.
- Test evidence is stored in a linked Google Spreadsheet; the source does not describe test scope or results in prose.
