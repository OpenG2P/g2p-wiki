---
title: OpenG2P Registry Pattern
type: concept
slug: concept-registry-pattern
sources:
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/iam-register/job.yaml
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/db-seed/job.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/iam-register/job.yaml
related:
  - concept-openg2p-modules
  - concept-consent-enforcement
  - concept-approval-workflow
  - concept-iam-rbac
  - concept-openg2p-deployment
  - entity-national-social-registry
  - entity-farmer-registry
  - entity-id-generator
  - entity-master-data-service
  - entity-consent-manager
  - entity-awe
  - entity-iam-service
  - comparison-registry-cluster
  - >-
    source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery
  - playbook-registry-use-case-implementation
tags:
  - registry
  - beneficiary
  - enrollment
  - dci
  - partner-api
  - staff-portal
  - pattern
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/iam-register/job.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/iam-register/job.yaml
---
## Definition

The OpenG2P Registry pattern is a repeatable deployment and data-management architecture shared by all OpenG2P registry instances. Each registry instance (National Social Registry, Farmer Registry, Social Registry) packages the same OpenG2P Registry Platform application code with domain-specific extension tables, ID type configurations, partner API enforcement settings, and IAM role catalogs. The pattern defines how a registry manages beneficiary data, integrates with the shared platform services, and exposes data to staff operators, beneficiary self-service, and external partners under consent governance.

## Where it appears

- [[entity-national-social-registry]] — NSR packaging: national social protection; 12-digit individual and 10-digit household IDs; prototype/demo grade
- [[entity-farmer-registry]] — Farmer Registry packaging: agricultural population; adds Lands, Crops, Livestock, Farm Inputs domain objects; farmer IDs
- Social Registry — third instance; entity page not yet ingested
- [[playbook-registry-use-case-implementation]] — implementation guidance for registry deployment and configuration
- [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]] — rationale for dynamic, verified-identity registries as DPI

## Variants and decisions

**Three API surfaces per instance:**
1. **Staff Portal API** — back-office management (record CRUD, search, change-request initiation, AWE approval tracking). Gated by Keycloak OIDC; self-registers its roles/permissions into [[entity-iam-service]] at install time.
2. **Partner API** — external programme access under DCI envelope conventions. Signature-verified against Partner Management public keys; field-clamped to consented scope via [[entity-consent-manager]]. Both controls default to fail-closed.
3. **Beneficiary Portal API** — beneficiary self-service (read own record). Gated by Keycloak; scoped to the authenticated individual's identity.

**Four hook jobs at install time:**
1. `postgres-init` — creates the registry DB and user in commons-postgresql
2. `db-seed` — waits for all application pods to pass `/ping`, then loads reference data, sample records (optional), profile images to MinIO, and Jinja templates to MinIO
3. `iam-register` — pushes application tile, permission mnemonic list, and role-to-permission mappings to [[entity-iam-service]]
4. AWE HMAC secret hook — pre-install Kubernetes Secret with `resource-policy: keep`; seeds the AWE callback signing secret into the shared AWE DB

**ID generator integration**: Each registry instance is assigned one or more ID types in [[entity-id-generator]] (e.g., `individual`, `household` for NSR; `farmer` for Farmer Registry). IDs are claimed atomically at enrollment via `POST /v1/idgenerator/{id_type}/id`.

**Geo reference data**: Administrative geography (country → state → district → block → village hierarchy) is sourced from [[entity-master-data-service]], not owned by the registry. The registry holds credentials for the master data DB but does not own its schema. The db-seed job writes any missing geo seeds to the master data DB at install time.

**AWE integration**: Change-request workflows for record modifications (field edits, status changes) are routed through the shared AWE instance. The HMAC-signed webhook callback returns the approval decision to the Staff Portal API. AWE is no longer a sub-chart dependency — it is installed once per environment by commons-services.

**Chart self-sufficiency**: Both NSR and Farmer Registry absorbed the base registry chart templates directly (vs inheriting via Helm dependency). This allows each registry chart to version and evolve independently without waiting for a compatible base chart release. The cost is that shared improvements to chart patterns must be propagated manually.

**Partner API backend configurability**: The partner key verification backend is operator-switchable per deployment: `partner-mgmt` (default and recommended), `keymanager` (legacy MOSIP Keymanager), or `local` (seeded test keys). This allows gradual migration from legacy MOSIP deployments.

**18-character release name constraint**: Enforced by `_validate.tpl` in all registry charts. Originates from the postgres-init id-generator Job naming pattern that embeds the release name twice, constrained by Kubernetes' 63-character label value limit.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-consent-enforcement]]
- [[concept-approval-workflow]]
- [[concept-iam-rbac]]
- [[concept-openg2p-deployment]]
- [[comparison-registry-cluster]]
