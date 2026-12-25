---
title: 'IAM Authentication Flow: Staff Portal Users'
type: source
slug: >-
  source-gitbook-identity-and-access-management-authentication-flow-staff-portal-users
sources:
  - >-
    gitbook/identity-and-access-management/authentication-flow/staff-portal-users.md
related: []
tags:
  - iam
  - authentication
  - staff-portal
  - keycloak
  - rbac
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e74b8958606c6478ecae58a13987814703e1d723a1407cda945b65d86f007c4b
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management/authentication-flow/staff-portal-users
---
## Origin

GitBook page at `gitbook/identity-and-access-management/authentication-flow/staff-portal-users.md`, part of the OpenG2P IAM authentication flow documentation.

## Summary

The Staff Portal home page renders one tile per application whose `user-type` is `staff` in the IAM `applications` table. Each tile is live only for staff users who hold at least one role on the matching Keycloak client in the staff realm; all other users see the tile greyed out. The IAM application's mnemonic in the IAM table doubles as its Keycloak client ID. Two special tiles are called out: the IAM tile (requires `IAM_ADMIN` role on `iam-staff-ui`) and the KeyCloak tile (always greyed out post-install because no `keycloak` client exists in the staff realm). The staff realm's `admin` user is the super admin and is granted roles by each chart's Keycloak setup; ordinary staff users receive only registry-scoped roles. The Keycloak master realm admin is a distinct identity from the staff realm admin, with its password stored in a Kubernetes Secret generated at install time.

## Key claims

- Staff Portal tiles are driven by the IAM `applications` table: only rows with `user-type = staff` appear as tiles.
- Application types recognized are `SPA-Registry`, `IB-Registry`, `Domain-Registry`, `PBMS`, and `Bridge`.
- A tile is enabled for a user only if they hold at least one role on the staff-realm Keycloak client whose ID matches the application's mnemonic in IAM.
- The IAM tile requires the `IAM_ADMIN` role on the `iam-staff-ui` Keycloak client; this role is granted to the staff realm `admin` and the `iam.admin` user (created by the IAM chart, password from `global.iamAdminUserPassword`).
- The KeyCloak tile is greyed out for all users, including `admin`, because the staff realm contains no client named `keycloak`.
- The staff realm `admin` is the super admin; each chart's Keycloak setup grants it a role on that chart's clients (Kafka, Superset, Master Data, AWE, Partner Management, Consent Manager, IAM, each registry).
- The Keycloak admin console is accessed with the master realm `admin` user, which is separate from the staff realm `admin`.
- The master realm `admin` password is auto-generated at install and stored in the Kubernetes Secret `<release>-keycloak` (e.g. `commons-keycloak`), key `admin-password`, visible under Storage → Secrets in Rancher.
- The staff realm `admin` password is set via Commons Base `keycloak-init` values, with a default of `admin`; the documentation advises changing it after install.

## Terminology introduced

- **Staff Portal tiles** — UI tiles on the Staff Portal home page, one per IAM application with `user-type = staff`, enabled or greyed out per user role.
- **`application-type`** — field on an IAM application row indicating the kind of application (`SPA-Registry`, `IB-Registry`, `Domain-Registry`, `PBMS`, `Bridge`).
- **application mnemonic** — the short identifier for an application in IAM that maps 1:1 to its Keycloak client ID in the staff realm.
- **staff realm** — the Keycloak realm used for staff user authentication, distinct from the agent realm and master realm.
- **super admin** — the staff realm `admin` user, automatically granted roles on every chart's Keycloak clients by install-time chart setup.
- **`iam.admin`** — a dedicated IAM admin user created by the IAM Helm chart; holds the `IAM_ADMIN` role on `iam-staff-ui`.
- **`global.iamAdminUserPassword`** — Helm values key controlling the `iam.admin` user password.
- **`commons-keycloak` Secret** — Kubernetes Secret holding the auto-generated master realm Keycloak admin password, key `admin-password`.

## Cross-references

- Staff Portal (Web UI) home page and tile logic
- IAM `applications` table and `user-type` / `application-type` fields
- Keycloak staff realm and its client list
- Commons Base `keycloak-init` Helm values
- OpenG2P Commons deployment (Keycloak chart, `<release>-keycloak` Secret)
- Kafka, Superset, Master Data, AWE, Partner Management, Consent Manager, and registry Keycloak clients (all in the staff realm)
- Agent App tile rules (referenced as shared logic in `README.md#application-tiles`)

## Notes for synthesis

- The KeyCloak tile is documented as permanently greyed out because the staff realm lacks a `keycloak` client — this is a design constraint worth flagging in an IAM entity page as a known gap or intentional limitation.
- Two `admin` users exist post-install (staff realm `admin` and master realm `admin`) with different scopes and passwords; this is a common operator confusion point and should be surfaced prominently in any IAM entity or deployment playbook page.
- The default `admin` password for the staff realm admin is noted as insecure; synthesis should flag this as a post-install hardening step.
- The source references a diagram (`IAM-Auth-Flow-Staff.png`) that is not reproduced in text; the actual auth flow steps for staff users are not fully described in this document — only the tile-visibility rules are covered.
