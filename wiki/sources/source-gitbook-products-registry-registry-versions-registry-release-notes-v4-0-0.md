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
  - v4
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: fb6f61545f3ed7875ba588e2db7e84a0270b8cff41c19ad37cb275e4c89ca041
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-release-notes-v4.0.0.md`, covering the v4.0.0 release of the OpenG2P Registry platform released on 17-Apr-2026.

## Summary

OpenG2P Registry v4.0.0 is the first release of the Gen 2 Registry platform, built around domain agnosticism as its core architectural principle. The platform provides a domain-neutral core registry that can be extended with domain-specific models via an extension framework, without modifying core code. The first domain manifestation shipped in this release is the Farmer Registry. Key capabilities introduced include Functional ID Generation via a decoupled ID Generator service, multi-provider OIDC/OAuth authentication via an IAM Service, a centralised change request infrastructure for all write operations, version history snapshots, asynchronous task processing via Celery, AES+KMS envelope encryption at rest, and comprehensive audit/verification logging. This release is explicitly incompatible with Gen 1 Registry (v3.x and earlier).

## Key claims

- v4.0.0 is the first release of the Gen 2 Registry platform; there is no previous version in this lineage.
- The core registry is domain-neutral; domain-specific registries are implemented entirely as extensions without modifying core platform code.
- The Farmer Registry is the reference domain implementation shipped with v4.0.0, demonstrating the extension architecture.
- The Farmer Registry implements the Farmer DCI Standards (spdci.org) in its ingestion and outgestion pipelines.
- Functional ID generation is decoupled — handled by the OpenG2P ID Generator service and configurable per Register.
- Authentication is OIDC/OAuth via the OpenG2P IAM Service; Keycloak support ships out of the box.
- All write operations flow through a centralised change request infrastructure with verification and approval workflows.
- Every register change is logged as a version snapshot linked to its originating change request.
- Background processing (ingestion, outgestion, deduplication, computation) uses Celery Workers and Beat.
- Sensitive fields are protected with envelope encryption: AES encryption combined with KMS key management.
- The release is NOT compatible with Gen 1 Registry (v3.x and before).
- Helm Chart version 4.0.0 is published at `openg2p-registry-gen2-deployment` tag `v4.0.0`.

## Terminology introduced

- **Registry Gen 2** — the new domain-agnostic registry platform architecture introduced in v4.0.0, distinct from Gen 1 (v3.x).
- **Domain Agnosticism** — the architectural principle that the core registry platform carries no domain-specific models; all domain logic lives in extension repositories.
- **Farmer Registry** — the first domain manifestation of Registry Gen 2, implementing farmer-domain models via the extension framework.
- **Metadata-Driven Extensibility** — the mechanism by which domain-specific registries are defined without modifying core platform code.
- **Functional ID Generation** — decoupled ID assignment per Register, handled by the OpenG2P ID Generator service.
- **Change Request Infrastructure** — centralised system through which all write operations are routed, enabling verification and approval workflows.
- **Version History** — per-change snapshots of register state, each linked to its originating change request.
- **Envelope Encryption** — AES encryption of sensitive fields with keys managed by a KMS (Key Management Service).

## Cross-references

- OpenG2P Registry (Gen 2 platform)
- Farmer Registry (domain extension)
- OpenG2P ID Generator (platform service for functional ID generation)
- OpenG2P IAM Service (identity and access management, ships with Keycloak)
- Celery Workers and Beat (async task processing)
- Change Management and Approval Workflow (feature area)
- Audit-ability and Trace-ability (feature area)
- Data Integrity, Security and Encryption (feature area)
- Farmer DCI Standards (spdci.org interoperability standard)
- Gen 1 Registry / Social Registry (prior incompatible platform, v3.x)
- Helm Chart v4.0.0 (`openg2p-registry-gen2-deployment`)

## Notes for synthesis

- This is the inaugural release of a fully redesigned platform; entity pages for Registry Gen 2 should treat this as the baseline, not an upgrade from v3.x.
- The Farmer Registry is described as a "manifestation" using the extension framework — entity pages for the Farmer Registry should emphasise that it contains no core platform modifications.
- The source references several sibling GitBook pages (features, design, developer-zone) that are likely ingested separately and should be cross-linked once those source pages exist.
- Known issues are tracked in Jira (openg2p.atlassian.net) behind a JQL filter with label `Reg_tagged_4.0.0`; this is an external reference and cannot be resolved within the wiki.
- Testing evidence is stored in a Google Sheets document (external); not reproducible within the wiki.
