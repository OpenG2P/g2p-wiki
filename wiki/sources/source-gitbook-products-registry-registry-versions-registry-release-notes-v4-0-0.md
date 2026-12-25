---
title: Registry Release Notes v4.0.0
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
  - versioning
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 99930e833e965cdd90d87c17fbd219d255bcbbc725655195cabe5a7304978d41
source_urls:
  - https://docs.openg2p.org/products/registry/registry/versions/registry-release-notes-v4.0.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-release-notes-v4.0.0.md`, the official release notes for OpenG2P Registry v4.0.0 (Helm chart 4.0.0, released 17-Apr-2026).

## Summary

Registry v4.0.0 is the first release of the Gen 2 Registry platform, built around **domain agnosticism** as its core architectural principle — the core platform is domain-neutral and domain-specific registries are added as extensions without modifying core code. The release ships the Farmer Registry as the reference domain manifestation, implementing the Farmer DCI Standards in its ingestion and outgestion pipelines. All write operations flow through a centralised change-request infrastructure with verification, approval, and version-snapshot logging. Background work (ingestion, outgestion, deduplication, computation) runs on Celery Workers and Beat. Sensitive fields are protected by envelope encryption (AES + KMS), and authentication is handled via OIDC/OAuth through OpenG2P IAM Service with Keycloak support. This release is a complete architectural break from Gen 1 (3.x and earlier) and is explicitly not backward-compatible.

## Key claims

- v4.0.0 is the first release of "Registry Gen 2"; it carries the subtitle "domain agnostic registry platform."
- Domain-specific registries (e.g., Farmer Registry) are implemented entirely as extensions using the extension framework; core platform code is not modified.
- Functional ID generation is decoupled and delegated to the OpenG2P ID Generator service, configurable per Register.
- All write operations route through a centralised change-request infrastructure that enforces verification and approval before state is committed.
- Every register change is stored as a version snapshot linked to its originating change request, enabling full audit and traceability.
- Async background processing (ingestion, outgestion, deduplication, computation) uses Celery Workers and Celery Beat.
- Sensitive fields use envelope encryption: AES for field-level encryption, KMS for key management.
- Multi-provider authentication is supported via OIDC/OAuth integration through OpenG2P IAM Service; Keycloak ships as the default provider.
- The Farmer Registry implements the Farmer DCI Standards (spdci.org) in its ingestion and outgestion pipelines.
- Gen 2 Registry is explicitly NOT COMPATIBLE with Gen 1 Registry (3.x and before); this is a breaking architectural change.
- Helm chart version 4.0.0 is pinned at the `openg2p-registry-gen2-deployment` repository at tag `v4.0.0`.

## Terminology introduced

- **Registry Gen 2** — the new domain-agnostic registry platform introduced in v4.0.0, distinct from the Gen 1 Social Registry (3.x lineage).
- **Domain agnosticism** — the architectural principle that the core registry platform carries no domain-specific models; domains are added purely as extensions.
- **Farmer Registry** — the first domain manifestation of Registry Gen 2, bundling farmer-domain models via the extension framework.
- **Extension framework** — the mechanism by which domain-specific registries add models and behaviour to the core platform without forking it.
- **Change request infrastructure** — the centralised pipeline through which all write operations must pass, enforcing verification and approval steps.
- **Version snapshot** — an immutable record of a register's state at a point in time, linked to the change request that caused it.
- **Envelope encryption** — the encryption scheme used for sensitive fields: AES for data, KMS for key wrapping.
- **Functional ID Generation** — decoupled ID generation delegated to the OpenG2P ID Generator service, configurable per Register.
- **Farmer DCI Standards** — the Data and Credential Interoperability standards for farmers' registries published at standards.spdci.org, implemented in the Farmer Registry pipelines.

## Cross-references

- OpenG2P Registry Gen 2 (core platform)
- Farmer Registry (domain extension)
- OpenG2P ID Generator (platform service for functional ID generation)
- OpenG2P IAM Service (authentication provider integration)
- Keycloak (default OIDC/OAuth identity provider)
- Celery (async task processing framework)
- Gen 1 Social Registry (3.x lineage, superseded and incompatible)
- DCI Standards / SPDCI Farmer Registry Standards
- OpenG2P Deployment (Helm chart repository: `openg2p-registry-gen2-deployment`)

## Notes for synthesis

- This is a first release with no prior Gen 2 version; the "Previous Version" field is explicitly blank, underscoring the clean architectural break.
- The entity page for Registry Gen 2 should note the Gen 1 incompatibility prominently — operators upgrading from 3.x cannot do an in-place migration.
- The Farmer Registry extension is described as a "reference implementation" of the extension framework, making it valuable for the entity page on the extension architecture pattern.
- Interoperability with Farmer DCI Standards is called out specifically for ingestion and outgestion, but no detail is given on the exact DCI envelope format used — this is a gap worth tracking.
- Testing evidence is linked to a Google Sheets document (not ingested as a raw source here); the synthesis pass should not treat untested claims from that sheet as confirmed.
- Known issues are tracked in Jira (openg2p.atlassian.net) and not enumerated in this document; the synthesis pass should treat the known-issues list as external and not in-scope.

## Links in the source

- [4.0.0](https://github.com/OpenG2P/openg2p-registry-gen2-deployment/tree/v4.0.0)
