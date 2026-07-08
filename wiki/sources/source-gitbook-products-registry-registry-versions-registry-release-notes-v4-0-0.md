---
title: Registry Release Notes v4.0.0
type: source
slug: >-
  source-gitbook-products-registry-registry-versions-registry-release-notes-v4-0-0
sources:
  - gitbook/products/registry/registry/versions/registry-release-notes-v4.0.0.md
related:
  - entity-farmer-registry
  - entity-iam-service
  - entity-id-generator
  - entity-openg2p-deployment
  - entity-openg2p-iam-service
  - entity-registry-platform
tags:
  - registry
  - release-notes
  - gen2
  - farmer-registry
  - v4
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: fb6f61545f3ed7875ba588e2db7e84a0270b8cff41c19ad37cb275e4c89ca041
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/versions/registry-release-notes-v4.0.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-release-notes-v4.0.0.md`, the official release notes for OpenG2P Registry v4.0.0 (Helm Chart v4.0.0, released 17-Apr-2026).

## Summary

Registry v4.0.0 is the first release of the Gen 2 Registry platform, built on domain agnosticism as its core architectural principle — the core registry is domain-neutral and domain-specific implementations are delivered as extensions without modifying platform code. The Farmer Registry ships as the first domain manifestation, built entirely via the extension framework. The release introduces change-request-centred write operations, version history snapshots, async task processing via Celery, envelope encryption at rest, and multi-provider OIDC/OAuth authentication through OpenG2P IAM Service. This release is explicitly incompatible with Gen 1 Registry (v3.x and earlier); there is no migration path stated.

## Key claims

- v4.0.0 is the first release of Registry Gen 2; there is no previous version.
- Domain agnosticism is the stated core architectural principle: domain-specific registries are extensions, not forks of core code.
- The Farmer Registry is the reference domain manifestation for v4.0.0, defined in a separate extensions repository.
- All write operations are routed through a centralised change-request infrastructure with verification and approval steps.
- Every register change is stored as a version snapshot linked to its originating change request, providing audit-ability and traceability.
- Functional ID generation is decoupled via the OpenG2P ID Generator service and is configurable per Register.
- Background work (ingestion, outgestion, deduplication, computation) runs via Celery Workers and Celery Beat.
- Sensitive fields use envelope encryption (AES + KMS).
- Authentication is handled via OIDC/OAuth integration through the OpenG2P IAM Service; Keycloak is the shipped provider.
- The Farmer Registry implements the Farmer DCI Standards (spdci.org) in its ingestion and outgestion pipelines.
- Known bugs are tracked in Jira with label `Reg_tagged_4.0.0`.
- A Google Sheets test plan document is linked for testing artefacts.

## Terminology introduced

- **Registry Gen 2** — the new domain-agnostic registry platform; contrasted with Gen 1 (v3.x, social-registry-based).
- **Domain agnosticism** — the principle that the core registry platform carries no domain-specific logic; domains are added via an extension framework.
- **Farmer Registry** — the first domain manifestation of Registry Gen 2, implementing farmer-specific data models via the extension framework.
- **Extension framework** — the mechanism by which domain-specific registries are built on top of the core without modifying it.
- **Change Request Infrastructure** — the centralised pathway through which all write operations flow, including verification and approval.
- **Version History** — per-register snapshots of every change, linked to the originating change request.
- **Envelope encryption** — AES encryption of sensitive fields with KMS-managed keys.
- **Register** — the unit of configuration within Registry Gen 2 (ID generation is configurable per Register).

## Cross-references

- OpenG2P Registry Gen 2 core platform
- Farmer Registry (domain manifestation)
- OpenG2P ID Generator service
- OpenG2P IAM Service (Keycloak integration)
- Celery Workers and Celery Beat (async processing)
- DCI Farmer Registry Standards (spdci.org)
- Helm Chart v4.0.0 (`openg2p-registry-gen2-deployment` repository, tag `v4.0.0`)
- Gen 1 Registry / Social Registry (v3.x, noted as incompatible)
- Jira bug tracker (label `Reg_tagged_4.0.0`)

## Notes for synthesis

- The incompatibility with Gen 1 Registry is asserted but no migration guidance is provided in this source; synthesis passes covering Gen 1 should flag this gap.
- The Farmer DCI Standards link points to an external standards body (spdci.org); this is the only interoperability standard named — worth checking whether other DCI standards are implemented in the core or only in domain extensions.
- The test plan is in a Google Sheets document (linked via embed); it may be ingested separately as a gdrive source.
- "Configurable per Register" for ID generation implies Register is a first-class configurable entity, but the exact configuration surface is not described in this source — deeper reading needed in the design and deployment docs.
