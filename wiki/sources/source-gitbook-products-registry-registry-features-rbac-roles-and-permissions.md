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
  - permissions
  - roles
  - access-control
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 9417f656bb9e129c3adca7f2ed861d5efd774e5f64dd44aa75fee6601fc58f70
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/rbac-roles-and-permissions
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/rbac-roles-and-permissions.md`, documenting the default RBAC roles and permissions for the OpenG2P Registry module managed via Keycloak under the `staff` realm.

## Summary

The OpenG2P Registry enforces role-based access control through Keycloak, with all roles scoped to the `staff` realm and `registry-staff-portal` client. Roles are divided into two classifications: Operations roles (governing day-to-day data workflows) and Configuration roles (controlling registry setup). Seven operations roles and four configuration roles are defined, each mapped to a precise set of fine-grained permissions. The defaults ship with the registry and can be customised via the Registry Helm chart during installation. Operations Administrator and Technical Administrator are superset roles that aggregate all permissions within their respective classifications.

## Key claims

- All RBAC roles and permissions are scoped to Keycloak realm `staff` and client `registry-staff-portal`.
- There are seven operations roles: Intake Officer (`registry-ops-intake-officer`), Intake Validator (`registry-ops-intake-verifier`), Data Editor (`registry-ops-registry-editor`), Data Validator (`registry-ops-registry-verifier`), Data Supervisor (`registry-ops-registry-approver`), Integration Manager (`registry-ops-integration-manager`), and Operations Administrator (`registry-ops-super-operator`).
- There are four configuration roles: Schema Designer (`registry-config-registry-configurator`), Integration Specialist (`registry-config-integration-configurator`), Reference Data Specialist (`registry-config-reference-data-configurator`), and Technical Administrator (`registry-config-super-configurator`).
- Fine-grained permissions follow a `<resource>:<action>` naming convention, with actions including `view`, `create`, `edit`, `delete`, and `approve`.
- Permission domains covered are: Intake & Verification, Register & Change Requests, Messages (incoming/outgoing), Registry Configuration, Integration (data models, ingest/outgest pipeline objects), and Reference Data.
- Operations Administrator (`registry-ops-super-operator`) is a superset of all seven operations roles' permissions.
- Technical Administrator (`registry-config-super-configurator`) is a superset of all four configuration roles' permissions.
- The `changeRequest:approve` permission exists but does not appear in any of the documented role–permission mappings (including Data Supervisor, which only has `changeRequest:view`).
- Default roles and permissions can be customised during installation via the Registry Helm chart.

## Terminology introduced

- **Operations roles** — roles governing day-to-day data management: intake, editing, verification, integration monitoring.
- **Configuration roles** — roles controlling registry setup: schemas, integrations, reference data.
- **Intake Officer** — role for initial data entry; technical name `registry-ops-intake-officer`.
- **Intake Validator** — role for verifying newly submitted intake records; technical name `registry-ops-intake-verifier`.
- **Data Editor** — role for editing existing registry records; technical name `registry-ops-registry-editor`.
- **Data Validator** — role for reviewing and verifying record changes; technical name `registry-ops-registry-verifier`.
- **Data Supervisor** — role for approving verified registry changes; technical name `registry-ops-registry-approver`.
- **Integration Manager** — role for monitoring data exchange with external systems; technical name `registry-ops-integration-manager`.
- **Operations Administrator** — superset operations role; technical name `registry-ops-super-operator`.
- **Schema Designer** — configuration role for domain schemas and validation rules; technical name `registry-config-registry-configurator`.
- **Integration Specialist** — configuration role for integration setup; technical name `registry-config-integration-configurator`.
- **Reference Data Specialist** — configuration role for reference/master data; technical name `registry-config-reference-data-configurator`.
- **Technical Administrator** — superset configuration role; technical name `registry-config-super-configurator`.
- **ingestPartner / ingestKeyPath / ingestExpression / ingestTemplate / ingestEnricher** — named objects within the registry's ingest pipeline, each independently permissioned.
- **outgestTemplate / outgestTopic** — named objects within the registry's outgest (output/publish) pipeline, each independently permissioned.

## Cross-references

- OpenG2P Registry module (the system these roles govern)
- Keycloak (the identity and access management system enforcing these roles)
- Registry Helm chart (the mechanism for customising roles and permissions at install time)
- Registry staff portal (`registry-staff-portal` Keycloak client)

## Notes for synthesis

- The `changeRequest:approve` permission is listed in the permissions catalogue but does not appear in any of the role–permission mapping tables — not even for Data Supervisor (which ostensibly "approves" changes) or Operations Administrator. This is either an omission in the documentation or a permission reserved for future use. Synthesis passes should flag this gap.
- The Data Supervisor role description says it "approves verified registry changes" but its permission mapping only grants `changeRequest:view` and `verificationChangeRequest:view` — no `changeRequest:approve`. This is an internal contradiction in the source.
- The source does not document how roles are assigned to users (e.g., whether assignment is done in the Keycloak admin console, via the registry UI, or via Helm values).
- No information is provided about whether roles can be combined (i.e., whether a single user can hold both operations and configuration roles simultaneously).
