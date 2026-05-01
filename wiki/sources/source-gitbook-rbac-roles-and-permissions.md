---
title: "RBAC Roles and Permissions — OpenG2P Registry"
type: source
slug: source-gitbook-rbac-roles-and-permissions
sources:
  - gitbook/products/registry/registry/features/rbac-roles-and-permissions.md
related: []
tags:
  - registry
  - rbac
  - keycloak
  - access-control
  - permissions
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/rbac-roles-and-permissions.md`, describing the default RBAC configuration shipped with the OpenG2P Registry module.

## Summary

The OpenG2P Registry enforces role-based access control via Keycloak, with all roles and permissions scoped to the `staff` realm and the `registry-staff-portal` client. Roles are grouped into two classifications: Operations (governing day-to-day data workflows) and Configurations (governing registry setup). Seven operations roles and four configuration roles are defined, each mapping to a discrete set of fine-grained permissions. Permissions follow a `resource:action` naming convention and span intake, register management, change requests, messaging, registry configuration, integration, and reference data. The Operations Administrator (`registry-ops-super-operator`) is a superset of all operations roles; the Technical Administrator (`registry-config-super-configurator`) is a superset of all configuration roles. Default roles can be customised at installation time via the Registry Helm chart.

## Key claims

- RBAC is enforced through Keycloak; the relevant realm is `staff` and the client is `registry-staff-portal`.
- There are 11 named roles in total: 7 Operations roles and 4 Configuration roles.
- Operations roles: Intake Officer (`registry-ops-intake-officer`), Intake Validator (`registry-ops-intake-verifier`), Data Editor (`registry-ops-registry-editor`), Data Validator (`registry-ops-registry-verifier`), Data Supervisor (`registry-ops-registry-approver`), Integration Manager (`registry-ops-integration-manager`), Operations Administrator (`registry-ops-super-operator`).
- Configuration roles: Schema Designer (`registry-config-registry-configurator`), Integration Specialist (`registry-config-integration-configurator`), Reference Data Specialist (`registry-config-reference-data-configurator`), Technical Administrator (`registry-config-super-configurator`).
- Permissions follow the pattern `resource:action` (e.g., `intakeForm:create`, `changeRequest:approve`).
- Permission domains cover: intake forms, intake verifications, register records and history, change requests and their verifications, incoming/outgoing messages, registry configuration, register definitions/tabs/sections, data models, ingest partners/key paths/expressions/templates/enrichers, outgest templates/topics, and reference data.
- The Intake Officer role has only `intakeForm:create` and `intakeForm:view`.
- The Data Supervisor role does not have `changeRequest:approve` despite being described as approving verified changes; its listed permissions are `register:view`, `registerHistory:view`, `changeRequest:view`, and `verificationChangeRequest:view` only.
- The Operations Administrator is a union of all seven operations role permission sets.
- The Technical Administrator is a union of all four configuration role permission sets.
- Default roles can be customised during installation via the Registry Helm chart.

## Terminology introduced

- **Operations roles** — roles governing day-to-day data management workflows (intake, editing, verification, integration monitoring).
- **Configuration roles** — roles governing registry setup (schemas, integrations, reference data).
- **`registry-staff-portal`** — the Keycloak client under which all registry roles and permissions are registered.
- **`staff` realm** — the Keycloak realm scoping all registry access control.
- **Intake Officer / `registry-ops-intake-officer`** — role responsible for initial data entry and submission.
- **Intake Validator / `registry-ops-intake-verifier`** — role responsible for verifying newly submitted intake records.
- **Data Editor / `registry-ops-registry-editor`** — role responsible for editing existing registry records and creating change requests.
- **Data Validator / `registry-ops-registry-verifier`** — role responsible for verifying change requests.
- **Data Supervisor / `registry-ops-registry-approver`** — role described as approving verified changes.
- **Integration Manager / `registry-ops-integration-manager`** — role for monitoring data exchange with external systems.
- **Operations Administrator / `registry-ops-super-operator`** — superset role covering all operations permissions.
- **Schema Designer / `registry-config-registry-configurator`** — role for configuring domain schemas, fields, and validation rules.
- **Integration Specialist / `registry-config-integration-configurator`** — role for configuring external integrations.
- **Reference Data Specialist / `registry-config-reference-data-configurator`** — role for maintaining master/reference data.
- **Technical Administrator / `registry-config-super-configurator`** — superset role covering all configuration permissions.
- **ingest partner** — an external system or counterpart configured to push data into the registry.
- **ingest key path / expression / template / enricher** — sub-resources of an ingest integration pipeline.
- **outgest template / topic** — sub-resources of an outgest (data export/push) integration pipeline.

## Cross-references

- Keycloak — identity and access management platform used to enforce RBAC
- OpenG2P Registry module — the system whose access is controlled by these roles
- Registry Helm chart — the deployment artefact that ships and customises default roles

## Notes for synthesis

- The Data Supervisor role description says it "approves verified registry changes, making them final and officially accepted," but its permission mapping does not include `changeRequest:approve`. The permission `changeRequest:approve` exists in the permissions catalogue but is not assigned to any role in the mappings provided. This is a potential gap or documentation inconsistency that the entity/concept synthesis pass should flag.
- The source does not document which roles or users are responsible for user/role administration within Keycloak itself — that concern may live outside the `registry-staff-portal` client.
- No information is given on whether roles are mutually exclusive or whether a user can hold multiple roles simultaneously.
