---
title: Registry Gen 2 Architecture — Cluster Comparison
type: comparison
slug: comparison-registry-gen2-architecture
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/db-seed/job.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/templates/_validate.tpl
  - raw/repos/id-generator/docs/functional-specs.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-id-generator
  - entity-keycloak-init
  - entity-audit-manager
  - concept-registry-thin-wrapper-pattern
  - concept-openg2p-modules
  - concept-openg2p-deployment
tags:
  - registry
  - farmer
  - nsr
  - gen2
  - comparison
  - architecture
  - vertical
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/functional-specs.md
---
## Purpose

This comparison answers: what entities make up the Registry Gen 2 product line, how do the deployed verticals fit together, and where do they differ in deployment shape, domain model, and chart ownership? It covers the two currently ingested vertical instantiations — Farmer Registry and National Social Registry — and their shared relationship to the base platform (whose entity pages are not yet present in this wiki pass).

## Cluster

- [[entity-farmer-registry]] — Registry Gen 2 instantiation for agricultural programmes; contributes `farmer-extension` Python package with farmer, household, land, crop, livestock, farm-inputs, and membership domain models; pure thin wrapper (delegates all Kubernetes templates to the base chart)
- [[entity-national-social-registry]] — Registry Gen 2 instantiation for national social protection targeting; contributes `nsr-extension` Python package with individual and household domain models; owns its own Helm templates; labelled "prototype" in its README
- **Registry Gen 2 base platform** (no entity page in current wiki pass) — provides Staff Portal API, Partner API, Beneficiary Portal API, Celery Worker, Celery Beat Producer, and Staff Portal UI Docker images that both verticals consume; defines the base data model, API surface, access control, and operational defaults that extensions build on

## How they fit together

Both verticals share the same five-service runtime topology: Staff Portal API (internal staff operations and change-request management), Partner API (external programme partners submitting beneficiary data), Beneficiary Portal API (beneficiary self-service), Celery Worker (async background jobs), and Celery Beat Producer (scheduled job triggers). The base platform Docker images are pinned in each vertical's Helm values; the `<domain>-extension` Python package is installed on top of those base images, injecting domain-specific models and seeded configuration.

At deploy time, both verticals use [[entity-id-generator]] as a Helm sub-chart to issue foundational IDs for their primary entity types. Both use [[entity-keycloak-init]] as a sub-chart for OIDC realm and client provisioning. NSR additionally wires [[entity-audit-manager]] (gated by `global.auditEnabled` and `global.auditManagerUrl`); the Farmer Registry inherits whatever audit wiring the base platform provides.

The canonical partner-data flow for both verticals is: external partner submits beneficiary/farmer data via Partner API → base platform classifies and enriches → change request raised → staff review via Staff Portal → approved changes persist to the registry → foundational IDs issued by the ID Generator for new records.

## Distinctions

| Dimension | Farmer Registry | National Social Registry |
|---|---|---|
| Domain entities | Farmer, Household, Land, Crop, Livestock, Farm Inputs, Membership | Individual, Household |
| Foundational ID types | `farmer` (12 digits), `household` (10 digits) | `individual` (12 digits), `household` (10 digits) |
| Helm template ownership | Delegates all templates to `openg2p-registry` base chart | Owns its own Helm templates |
| Base chart dependency | `openg2p-registry` pinned at `0.0.0-develop` | No single base chart dependency; extension package + own templates |
| Beneficiary portal | Inherited from base platform | Explicitly enabled as a named Deployment (`benePortalApi`) |
| MinIO usage | Not visible in structural files | Object storage for profile images (S3 pre-signed URLs) and Jinja document templates |
| DB seed complexity | Single Job: register definitions + optional sample data | Three-flag Job: sample data + profile images (MinIO) + document templates (MinIO) |
| Release name constraint | None enforced by chart | 18-character hard cap enforced by `_validate.tpl` (postgres-init label overflow protection) |
| Prototype status | Not stated | Explicitly labelled "prototype" in README |
| Audit Manager integration | Inherited from base (not visible in structural files) | Explicit flags: `global.auditEnabled`, `global.auditManagerUrl` |
| Redis subchart version | Not visible (inherited from base) | Redis v19.6.4 subchart pinned in Chart.lock |
| Keycloak init version | Inherited from base | keycloak-init v1.1.1 explicitly pinned |

## Open questions

1. **Base platform entity page is missing.** Entity pages for the Registry Gen 2 base platform (`openg2p-registry-gen2-core`, `-apis`, `-celery`, `-deployment`, `-staff-portal-ui`, `-standards`, `-ui-widgets`) are absent from the current wiki pass — the git status shows them as deleted. Until they are regenerated, the base platform's API surface, data model, and rationale are undocumented in the wiki. All characterisation of the shared five-service topology is currently inferred from the vertical entity pages.

2. **Consent Management integration.** Both verticals presumably integrate with the Consent Management microservice (see [[source-gitbook-platform-platform-services-consent-management-design-consent-management]]), but this integration is not visible in the structural files ingested for either vertical.

3. **AWE integration status.** The AWE–Registry integration design (see [[source-gitbook-platform-platform-services-approval-workflow-engine-integration-with-registry]]) describes a planned replacement of the Registry's built-in change-request approval with AWE-orchestrated approvals. Whether either vertical has deployed this integration in production is unclear from the structural files.

4. **Standards compliance layer.** A `openg2p-registry-gen2-standards` entity was present in a prior synthesis pass (visible in git deleted files). This entity presumably documented DCI/G2P Connect compliance for the Registry API surface. Its content is unavailable in this pass; the gap leaves the wiki without a documented standards-compliance page for the Registry.

5. **Farmer Registry MinIO.** The Farmer Registry's use of MinIO (for sample-data images or document templates analogous to NSR) is not visible in the ingested structural files. It may be absent, or it may be configured at the base platform level without surfacing in the wrapper chart values.
