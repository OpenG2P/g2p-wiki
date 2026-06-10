---
title: Registry Gen 2 Helm Chart Version History
type: source
slug: source-gitbook-products-registry-registry-versions-readme
sources:
  - gitbook/products/registry/registry/versions/README.md
related: []
tags:
  - registry
  - helm
  - versions
  - deployment
  - changelog
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 0ee60d192c859ab8eec515c279067cbf07847597be5993d4344806580ca9c95c
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/versions'
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/README.md` — the version history table for the OpenG2P Registry (Gen 2) Helm chart (`openg2p-registry`).

## Summary

This source tracks released and in-progress versions of the OpenG2P Registry Gen 2 Helm chart. The first stable release (4.0.0, April 2026) manifested the Farmer Registry using domain models from a separate extensions repository. Version 4.1.0 (May 2026) was a hardening release focused on operational correctness: internal Kubernetes DNS for service-to-service calls, corrected MinIO endpoint, resource limits, release-name length validation, and Audit Manager integration. Version 4.2.0-develop (in progress as of May 2026) adds the Approval Workflow Engine (AWE) as a platform-level subchart with its own Keycloak clients and dedicated database.

## Key claims

- 4.0.0 is the first release of Registry Gen 2 as a domain-agnostic registry platform; it ships with the Farmer Registry domain models supplied via an extensions repository.
- 4.0.0 component versions: `farmer-registry-staff-portal-api:v1.0.2`, `farmer-registry-partner-api:v1.0.2`, `farmer-registry-celery:v1.0.2` (beat-producer + worker), `registry-staff-portal-ui:v1.0.2`.
- 4.1.0 switched intra-cluster service-to-service calls (ID Generator, Staff Portal API) to internal Kubernetes service DNS.
- 4.1.0 corrected the MinIO endpoint to the S3 API host (`minio-api.<ns>`) and made it operator-configurable.
- 4.1.0 introduced a release-name length validator (max 18 characters) and added resource requests/limits for all components.
- 4.1.0 aligned Master Data DB names with commons-services and added Audit Manager connection and an uninstall script.
- 4.2.0-develop integrates AWE (Approval Workflow Engine) as a platform subchart (`openg2p-awe 0.0.0-develop`) with backend, admin UI, Keycloak clients (`awe-admin-portal`, `awe-admin-resolver`), and a dedicated `<release>_awe` database.
- The deployment source repository is `OpenG2P/openg2p-registry-gen2-deployment`; tags follow the pattern `v<major>.<minor>.<patch>`.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — a platform-level subchart introduced in 4.2.0-develop that provides approval workflow capability to the Registry Gen 2 stack.
- **`-develop` suffix** — denotes an in-progress (unreleased) Helm chart version; its Last Modified date is updated continuously as work proceeds.
- **extensions repository** — a separate repository supplying domain-specific models (e.g., Farmer Registry domain models) to the domain-agnostic Registry Gen 2 platform.

## Cross-references

- OpenG2P Registry Gen 2 deployment repository (`openg2p-registry-gen2-deployment`)
- Farmer Registry (domain instantiation of Registry Gen 2 at 4.0.0)
- Approval Workflow Engine (AWE) — integrated in 4.2.0-develop
- Helm Chart 4.x deployment details page (`gitbook/products/registry/registry/deployment/helm-chart-4.x.md`)
- ID Generator service (referenced as a service-to-service call target in 4.1.0)
- MinIO (object storage, endpoint corrected in 4.1.0)
- Keycloak (IAM provider; AWE adds two new clients in 4.2.0-develop)
- Audit Manager (connected in 4.1.0)

## Notes for synthesis

- The source does not specify which repository supplies the Farmer Registry domain models — synthesis should cross-reference the extensions repository to clarify this.
- 4.1.0 and 4.0.0 share identical component image versions (both list `v1.0.2`); this is stated explicitly in the source ("Same as 4.0.0") — 4.1.0 is a chart-level change only, not an application-level release.
- The AWE subchart version in 4.2.0-develop is `0.0.0-develop`, indicating AWE itself has no stable release yet; synthesis should note this when characterising AWE maturity.
