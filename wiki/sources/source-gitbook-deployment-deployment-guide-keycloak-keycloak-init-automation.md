---
title: Keycloak Init Automation
type: source
slug: source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation
sources:
  - gitbook/deployment/deployment-guide/keycloak/keycloak-init-automation.md
related: []
tags:
  - keycloak
  - deployment
  - automation
  - helm
  - identity
  - oidc
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 4d4b8e7db7760bbebeaa230d6133b61aabd8d0dd4263ab9c686370f963f68ccb
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/deployment-guide/keycloak/keycloak-init-automation
external_refs:
  - kind: jira
    key: G2P-4456
    url: 'https://openg2p.atlassian.net/browse/G2P-4456'
---
## Origin

GitBook documentation page at `gitbook/deployment/deployment-guide/keycloak/keycloak-init-automation.md`, sourced from the OpenG2P documentation repository. Source code at https://github.com/OpenG2P/keycloak-init.

## Summary

The `keycloak-init` tool automates bulk creation of Keycloak realms and clients during OpenG2P environment setup. It is a Python script packaged as a Docker image and deployed via a Helm chart into a Kubernetes namespace. The tool is fully idempotent: realms and clients that already exist are left untouched, and running it multiple times produces the same result. Client secrets are auto-generated and stored as Kubernetes secrets so that module Helm charts can read them without requiring secrets to be passed as installation parameters. The tool also supports optional creation of users with temporary passwords and role assignments, as well as applying per-realm login and admin themes.

## Key claims

- The tool manages realms (create if absent, skip if present), clients with OIDC settings and protocol mappers, client secrets stored as Kubernetes secrets, client roles (including composite roles), realm/admin themes, and optional users.
- Configuration is entirely caller-supplied via `values.yaml` under the `realms` key; the chart ships with no defaults, ensuring parent chart overrides fully replace rather than merge.
- Client secrets are generated automatically and stored as Kubernetes secrets in the installation namespace; consuming module Helm charts reference these secrets directly.
- Composite client roles are created in two passes: all roles first, then composite relationships — this is backward compatible with existing string-list `clientRoles` usage.
- Users are created with temporary passwords; the user is forced to change the password on first login. If a user already exists, creation is skipped.
- Themes (`loginTheme`, `adminTheme`) are only updated when they differ from the current Keycloak setting, preserving idempotency.
- Available OpenG2P themes: `openg2p-admin` (login + admin), `staff-portal` (login + admin), `g2p-advisor` (login only), sourced from the `keycloak-themes` image.
- The Helm chart must be installed in the same namespace where client secrets should reside; this may differ from the namespace where Keycloak itself runs.
- The `publicClient: true` flag disables client secrets and service accounts (suitable for SPAs); the default is `false` (confidential client).
- Uninstalling the Helm chart does not delete Keycloak realms, clients, or Kubernetes secrets — these must be removed manually.
- Two GitHub Actions workflows are configured: Docker Publish (on push to `docker/`) and Helm Publish (on push to `helm/`).
- The Docker image is published to `docker.io/openg2p/keycloak-init:<branch-name>`.
- Changelog begins at version 1.2.0 (2026-09-01); 1.1.0 added user creation; 1.0.0 was the first stable release (2026-04-17).

## Terminology introduced

- **keycloak-init** — the OpenG2P tool (Python script + Docker image + Helm chart) for automated, idempotent Keycloak realm and client provisioning.
- **realms key** — the top-level `values.yaml` key under which all realm and client configuration is defined for keycloak-init.
- **composite roles** — Keycloak client roles that contain other roles as members; keycloak-init supports defining them via an object format with a `composites` list.
- **openg2p-admin** — an OpenG2P-branded Keycloak login and admin theme.
- **staff-portal** (theme) — a Keycloak login and admin theme for the OpenG2P staff portal.
- **g2p-advisor** (theme) — a Keycloak login theme for the G2P Advisor application.
- **keycloak-themes** — a separate OpenG2P image/repo that provides the custom Keycloak theme files referenced by keycloak-init.

## Cross-references

- Keycloak (identity and access management platform)
- OpenG2P Social Registry (referenced as example client `openg2p-sr`)
- Superset (referenced as example client `openg2p-superset`)
- keycloak-themes repository (https://github.com/OpenG2P/keycloak-themes)
- Module Helm charts that consume Kubernetes client secrets produced by keycloak-init
- Rancher (mentioned as an alternative to CLI for secret creation)

## Notes for synthesis

- The document is specific to Kubernetes/Helm deployment environments; there is no documented path for non-Kubernetes installations.
- The Helm chart's requirement to be installed in the target namespace (not necessarily Keycloak's namespace) is a non-obvious constraint worth surfacing in any deployment guide entity page.
- The changelog version history reveals this tool matured rapidly in early 2026 (0.0.0-develop in March 2026, 1.0.0 stable in April 2026), suggesting it is relatively new infrastructure.
- No documentation is provided for how keycloak-init integrates with the broader OpenG2P deployment pipeline (e.g., whether it is called by a parent umbrella chart or run as a standalone step); this is a gap.
- The `existingSecret`/`existingSecretKey` pattern for the Keycloak admin credential is worth noting as the standard pattern for sensitive values in this chart ecosystem.

## Links in the source

- [https://github.com/OpenG2P/keycloak-init](https://github.com/OpenG2P/keycloak-init/tree/develop)
- [1.1.1](https://github.com/OpenG2P/keycloak-init/tree/1.1.1)
- [1.1.0](https://github.com/OpenG2P/keycloak-init/tree/1.1.0)
- [1.0.0](https://github.com/OpenG2P/keycloak-init/tree/1.0.0)
- [tests/local_clients.yaml](https://github.com/OpenG2P/keycloak-init/blob/develop/tests/local_clients.yaml)
