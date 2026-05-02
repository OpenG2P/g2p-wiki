---
title: "RBAC Roles and Permissions"
type: concept
slug: concept-rbac-permissions
sources:
  - raw/gitbook/products/registry/registry-features/rbac-roles-and-permissions.md
  - raw/gitbook/products/registry/registry-developer-zone/non-functional-requirements.md
related:
  - source-gitbook-products-registry-registry-features-rbac-roles-and-permissions
  - source-gitbook-products-registry-registry-developer-zone-non-functional-requirements
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - comparison-registry-api-surfaces
  - concept-change-management
tags:
  - security
  - registry
  - concept
  - rbac
  - keycloak
created: 2026-05-02
updated: 2026-05-02
confidence: medium
---

## Definition

The OpenG2P Registry Gen2 platform enforces role-based access control (RBAC) through Keycloak, with all roles scoped to the `staff` realm and the `registry-staff-portal` client. Every HTTP endpoint in the Staff Portal API declares a required permission (e.g., `changeRequest:approve`, `dataModel:create`), and the `openg2p-fastapi-auth` library validates the authenticated JWT against those permissions before the request reaches business logic. Roles are divided into two classifications: **Operations roles** governing day-to-day data workflows (record creation, change request review, intake form processing), and **Configuration roles** governing structural setup (data model management, ingestion configuration, registry configuration). The Partner API uses a different mechanism — partner identity is established via signature validation against configured `IncomingModelSignaturePatterns` rather than Keycloak roles.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — every Staff Portal API endpoint in the code carries an explicit permission annotation visible in the controller signatures; permissions span `dataModel:*`, `ingestKeyPath:*`, `incomingMessage:view`, `changeRequest:create/approve`, `completionScore:view`, `referenceData:view`, `intakeForm:create/approve`, `register:view`.
- [[entity-openg2p-registry-gen2-deployment]] — a `keycloak-init` sub-chart provisions the Keycloak realm and OIDC client at install time; Keycloak base URL is configured via `global.keycloakBaseUrl`.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — the Staff Portal UI delegates authentication entirely to Keycloak via OIDC; the `IAM_URL` and `LOGIN_PROVIDER_ID` environment variables wire the UI to the correct realm.
- [[source-gitbook-products-registry-registry-features-rbac-roles-and-permissions]] — the authoritative feature description specifying the two role classifications, Keycloak scope, and the division of Operations vs Configuration roles.
- [[source-gitbook-products-registry-registry-developer-zone-non-functional-requirements]] — lists security as a non-functional requirement category for the Gen2 platform.

## Variants and decisions

**Operations vs Configuration roles:** The platform separates day-to-day workflow permissions from structural configuration permissions. Implementers must decide which staff members receive Configuration roles (allowing them to define data models, ingestion templates, and registry structure) vs Operations roles (limited to data entry, change request review, and reporting). Granting Configuration roles broadly risks unintentional schema changes that affect all records in a Register.

**Permission granularity:** Permissions are expressed as `resource:action` pairs (e.g., `changeRequest:approve`, `dataModel:edit`). The full list of permissions visible in the Staff Portal API code covers approximately 15 distinct resource-action combinations. Implementers map these to Keycloak roles, with the exact mapping not specified in available sources.

**Partner authentication:** The Partner API does not use Keycloak roles for partner systems. Instead, partner identity is verified by matching incoming payload signatures against configured `IncomingModelSignaturePatterns` in the database. This means partner credentials are managed separately from staff credentials — operators adding a new partner integration must configure both the Keycloak client (if the partner also accesses any staff-facing endpoint) and the signature pattern in the database.

**Keycloak realm choice:** The `keycloak-init` sub-chart provisions a dedicated realm and client at install time. Implementers who already operate a shared Keycloak instance must decide whether to use the provisioned realm, merge roles into an existing realm, or skip the init sub-chart and configure manually — the deployment chart supports all three via the `keycloak-init.enabled` toggle.

## Related concepts

- [[concept-change-management]] — the change-request approval workflow is gated by the `changeRequest:approve` permission; the RBAC model determines which staff roles can approve vs only create change requests.
- [[comparison-registry-api-surfaces]] — the three API surfaces (Staff Portal, Partner, Beneficiary Portal) each use different authentication mechanisms; this concept covers the Staff Portal's Keycloak-backed RBAC in detail.
