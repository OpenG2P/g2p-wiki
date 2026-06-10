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
  - access-control
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 9417f656bb9e129c3adca7f2ed861d5efd774e5f64dd44aa75fee6601fc58f70
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/rbac-roles-and-permissions
---
## Origin

GitBook page at `products/registry/registry/features/rbac-roles-and-permissions.md` in the OpenG2P documentation repository.

## Summary

The OpenG2P Registry enforces role-based access control through Keycloak, scoped to the `staff` realm and `registry-staff-portal` client. Roles are divided into two classifications: Operations (7 roles governing day-to-day data workflows) and Configuration (4 roles governing registry setup). Permissions follow a `resource:action` naming convention with four standard actions — `view`, `create`, `edit`, `delete`. Each role is assigned a precise subset of these permissions, with `Operations Administrator` (`registry-ops-super-operator`) and `Technical Administrator` (`registry-config-super-configurator`) acting as supersets of their respective classification groups. The entire default role/permission set can be customised at installation time via the Registry Helm chart.

## Key claims

- All roles are scoped to Keycloak realm `staff`, client `registry-staff-portal`.
- Seven Operations roles ship by default: Intake Officer, Intake Validator, Data Editor, Data Validator, Data Supervisor, Integration Manager, Operations Administrator.
- Four Configuration roles ship by default: Schema Designer, Integration Specialist, Reference Data Specialist, Technical Administrator.
- Technical names follow two prefixes: `registry-ops-*` for Operations roles and `registry-config-*` for Configuration roles.
- Permissions use a `resource:action` pattern. Resources include `intakeForm`, `verificationIntakeForm`, `register`, `registerHistory`, `changeRequest`, `verificationChangeRequest`, `incomingMessage`, `outgoingMessage`, `registryConfiguration`, `registerDefinition`, `registerTab`, `registerSection`, `dataModel`, `ingestPartner`, `ingestKeyPath`, `ingestExpression`, `ingestTemplate`, `ingestEnricher`, `outgestTemplate`, `outgestTopic`, and `referenceData`.
- `Operations Administrator` (`registry-ops-super-operator`) is an explicit superset of all Operations role permissions.
- `Technical Administrator` (`registry-config-super-configurator`) is an explicit superset of all Configuration role permissions.
- The `Data Supervisor` role (`registry-ops-registry-approver`) holds `changeRequest:approve` semantically but its listed permission set only includes view permissions — the approval action is referenced in the role description but not listed in the role-permission mapping table.
- Default roles can be customised via the Registry Helm chart at installation time.

## Terminology introduced

- **Operations roles** — roles governing day-to-day data management: intake, editing, verification, and integration monitoring.
- **Configuration roles** — roles governing registry setup: schemas, integrations, and reference data.
- **`registry-staff-portal`** — the Keycloak client under which all Registry RBAC is managed.
- **`staff` realm** — the Keycloak realm scoping all Registry roles and permissions.
- **`registry-ops-super-operator`** — technical name for the Operations Administrator role (superset of all ops permissions).
- **`registry-config-super-configurator`** — technical name for the Technical Administrator role (superset of all config permissions).
- **ingest/outgest** — terms used for data flowing into (`ingest`) and out of (`outgest`) the registry via partner integrations; reflected in permission resource names.

## Cross-references

- OpenG2P Registry (the module these roles apply to)
- Keycloak (the IAM system enforcing RBAC)
- Registry Helm chart (controls default role/permission installation)
- Registry staff portal (the UI client bound to these permissions)

## Notes for synthesis

- The `Data Supervisor` role description says it "approves verified registry changes", and the permission list includes `changeRequest:approve`, but the role-permission mapping table for `registry-ops-registry-approver` does not include `changeRequest:approve` — only view permissions are listed. This is a potential error or omission in the source that synthesis and future entity pages should flag rather than silently resolve.
- The `Integration Manager` role is mapped only to `incomingMessage:view` and `outgoingMessage:view` — a narrow surface for a role described as managing data exchange with external systems. Worth noting as potentially incomplete in the source.
- The `changeRequest:approve` permission appears in the permissions catalogue but is absent from every role-permission mapping table, including Operations Administrator. Its actual assignment is unclear from this source alone.
