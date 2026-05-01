---
title: "Registry Release Notes v4.0.0"
type: source
slug: source-gitbook-registry-release-notes-v4-0-0
sources: [gitbook/products/registry/registry/versions/registry-release-notes-v4.0.0.md]
related: []
tags: [registry, release-notes, gen2, farmer-registry, v4]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-release-notes-v4.0.0.md`, documenting the v4.0.0 release of OpenG2P Registry Gen 2, released 17-Apr-2026.

## Summary

OpenG2P Registry v4.0.0 is the first release of the Gen 2 Registry platform, built around domain agnosticism as its core architectural principle — the core registry is domain-neutral, and domain-specific registries are implemented as extensions without modifying core platform code. The Farmer Registry ships as the first reference domain manifestation, implemented entirely via the extension framework. Key capabilities include centralized change-request-based write operations with approval workflows, version history snapshots linked to change requests, async task processing via Celery, envelope encryption (AES + KMS) for sensitive fields, and multi-provider OIDC/OAuth authentication through the OpenG2P IAM Service. This release is a complete architectural break and is not compatible with Gen 1 Registry (v3.x and earlier).

## Key claims

- Registry v4.0.0 is the first release of Registry Gen 2 and introduces a domain-agnostic architecture; domain-specific registries are built as extensions without modifying core code.
- The Farmer Registry is the first domain manifestation of Registry Gen 2, implemented using the extension framework and implementing Farmer DCI Standards (spdci.org) in its ingestion and outgestion pipelines.
- Functional ID generation is decoupled and handled by the OpenG2P ID Generator, configurable per Register.
- All write operations flow through a centralized change-request infrastructure with verification and approval steps.
- Every register change is logged as a version snapshot linked to its originating change request, providing full audit-ability and traceability.
- Background processing (ingestion, outgestion, deduplication, computation) is handled by Celery Workers and Beat.
- Sensitive fields are encrypted at rest using envelope encryption (AES + KMS).
- Multi-provider authentication is provided via OIDC/OAuth integration through the OpenG2P IAM Service, shipping with Keycloak support.
- v4.0.0 is NOT compatible with Gen 1 Registry (v3.x and earlier); it is a completely new architecture.
- Helm Chart version for this release is 4.0.0, tracked at `openg2p-registry-gen2-deployment` tag `v4.0.0`.

## Terminology introduced

- **Registry Gen 2** — the new domain-agnostic generation of the OpenG2P Registry platform, first released as v4.0.0.
- **Domain Agnosticism** — architectural principle whereby the core registry platform carries no domain-specific models; domains are introduced exclusively through extensions.
- **Farmer Registry** — the first domain manifestation of Registry Gen 2, implementing farmer domain models via the extension framework.
- **Change Request Infrastructure** — centralized mechanism through which all write operations are routed, enabling verification and approval workflows before data mutation.
- **Version History** — per-register versioning where every change is captured as a snapshot tied to its originating change request.
- **Envelope Encryption** — encryption-at-rest approach using AES encryption wrapped with a KMS-managed key for sensitive fields.
- **Farmer DCI Standards** — interoperability standard from spdci.org applied to the Farmer Registry ingestion and outgestion pipelines.

## Cross-references

- OpenG2P Registry (Gen 2 core platform)
- Farmer Registry (domain extension)
- OpenG2P ID Generator (Functional ID generation service)
- OpenG2P IAM Service (multi-provider OIDC/OAuth authentication, Keycloak)
- Celery Workers and Beat (async task processing)
- OpenG2P Platform deployment infrastructure
- Gen 1 Registry / Social Registry (v3.x — explicitly incompatible predecessor)
- Farmer DCI Standards (spdci.org interoperability standard)

## Notes for synthesis

- This is a first release with no previous version, so there are no migration paths from Gen 2 to assess — but the explicit Gen 1 incompatibility is significant and should be surfaced on any entity page covering the Registry.
- The Farmer Registry is described as a "manifestation" and "reference implementation" of the extension framework; future domain registries should follow the same pattern, but no other domain registries are mentioned here.
- Known issues are tracked in Jira (openg2p.atlassian.net) filtered by label `Reg_tagged_4.0.0`; the wiki cannot enumerate them but synthesis passes should note that a live issues list exists.
- Non-functional requirements (security and performance testing) are documented separately in `developer-zone/non-functional-requirements.md` — that document should be ingested to complement this entry.
- The release date (17-Apr-2026) is after the knowledge cutoff typically assumed; treat all v4.0.0 claims as current and authoritative from this source.
