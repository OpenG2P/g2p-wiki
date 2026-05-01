---
title: RBAC Roles and Permissions — OpenG2P Registry
type: source
slug: source-gitbook-products-registry-registry-features-rbac-roles-and-permissions
sources:
  - gitbook/products/registry/registry/features/rbac-roles-and-permissions.md
related: []
tags:
  - registry
  - rbac
  - keycloak
  - roles
  - permissions
  - access-control
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 9417f656bb9e129c3adca7f2ed861d5efd774e5f64dd44aa75fee6601fc58f70
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/rbac-roles-and-permissions.md`, documenting the default RBAC roles and permissions for the OpenG2P Registry module managed via Keycloak.

## Summary

The OpenG2P Registry enforces role-based access control (RBAC) through Keycloak, scoped to the `staff` realm and the `registry-staff-portal` client. Roles are divided into two classifications: Operations roles (governing day-to-day data workflows) and Configuration roles (governing registry setup and schema). There are 7 operations roles and 4 configuration roles, each mapped to a specific set of fine-grained permissions. Permissions cover intake and verification, register and change request management, messaging, registry configuration, integration, and reference data. Both the Operations Administrator and Technical Administrator roles are supersets of all roles within their respective classification. Default roles and permissions can be customised during installation via the Registry Helm chart.

## Key claims

- RBAC is implemented via Keycloak under the `staff` realm and `registry-staff-portal` client.
- There are 7 operations roles: Intake Officer (`registry-ops-intake-officer`), Intake Validator (`registry-ops-intake-verifier`), Data Editor (`registry-ops-registry-editor`), Data Validator (`registry-ops-registry-verifier`), Data Supervisor (`registry-ops-registry-approver`), Integration Manager (`registry-ops-integration-manager`), and Operations Administrator (`registry-ops-super-operator`).
- There are 4 configuration roles: Schema Designer (`registry-config-registry-configurator`), Integration Specialist (`registry-config-integration-configurator`), Reference Data Specialist (`registry-config-reference-data-configurator`), and Technical Administrator (`registry-config-super-configurator`).
- Permissions are fine-grained and grouped into six functional areas: Intake & Verification, Register & Change Requests, Messages, Registry Configuration, Integration, and Reference Data.
- The Operations Administrator role (`registry-ops-super-operator`) is a superset of all 7 operations roles' permissions.
- The Technical Administrator role (`registry-config-super-configurator`) is a superset of all 4 configuration roles' permissions, encompassing all configuration and integration permissions.
- Integration-related permissions include full CRUD over data models, ingest partners, ingest key paths, ingest expressions, ingest templates, ingest enrichers, outgest templates, and outgest topics.
- Registry configuration permissions include full CRUD over register definitions, register tabs, and register sections, plus view/edit of registry configuration itself.
- Default roles and permissions are shipped with OpenG2P Registry and can be customised via the Registry Helm chart during installation.

## Terminology introduced

- **Operations roles** — roles governing day-to-day data management workflows (intake, editing, verification, integration monitoring).
- **Configuration roles** — roles controlling registry setup, schemas, integrations, and reference data.
- **Intake Officer** — role for initial data entry and submission of new records.
- **Intake Validator** — role for validating newly submitted intake records.
- **Data Editor** — role for editing and updating existing registry records.
- **Data Validator** — role for reviewing and verifying changes to registry records.
- **Data Supervisor** — role for approving verified registry changes, making them final.
- **Integration Manager** — role for managing and monitoring data exchange between registry and external systems.
- **Operations Administrator** — superset role with full operational control across the registry.
- **Schema Designer** — role for configuring domain schemas, fields, and validation rules.
- **Integration Specialist** — role for setting up and managing external system integrations.
- **Reference Data Specialist** — role for maintaining master/reference data used across the registry.
- **Technical Administrator** — superset role with full control over all configuration aspects.
- **intakeForm** — permission resource representing intake forms (create, view).
- **verificationIntakeForm** — permission resource representing intake verification records.
- **changeRequest** — permission resource for registry change requests (view, create, approve).
- **verificationChangeRequest** — permission resource for change request verifications.
- **registerDefinition** — permission resource for register definitions (CRUD).
- **registerTab** / **registerSection** — permission resources for structural elements of a register.
- **ingestPartner**, **ingestKeyPath**, **ingestExpression**, **ingestTemplate**, **ingestEnricher** — permission resources for inbound data integration configuration.
- **outgestTemplate**, **outgestTopic** — permission resources for outbound data integration configuration.
- **referenceData** — permission resource for master/reference data (CRUD).

## Cross-references

- Keycloak (identity and access management provider, `staff` realm)
- OpenG2P Registry module (`registry-staff-portal` Keycloak client)
- Registry Helm chart (used for customising default roles and permissions during installation)

## Notes for synthesis

- The `changeRequest:approve` permission is listed in the permissions catalogue but does not appear in the Data Supervisor role mapping — Data Supervisor only has `changeRequest:view` and `verificationChangeRequest:view`. This may be an intentional omission (approval is implicit via a different mechanism) or a documentation gap.
- No role is explicitly mapped to `changeRequest:approve`; entity/concept pages covering the change management workflow should flag this as a potential gap.
- The source does not describe how roles are assigned to users (whether via Keycloak admin UI, automated provisioning, or HR integration).
