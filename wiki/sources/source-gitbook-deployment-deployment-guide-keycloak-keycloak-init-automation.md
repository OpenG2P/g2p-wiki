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
  - docker
  - oidc
  - identity
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_hash: d34d018b5b375551d4e15cea45387c6c4969d8b97e4e20f113bbda65385a7ee2
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/keycloak-init-automation
external_refs:
  - kind: jira
    key: G2P-4456
    url: 'https://openg2p.atlassian.net/browse/G2P-4456'
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-init-automation.md`, sourced from the OpenG2P documentation repository.

## Summary

The `keycloak-init` tool automates bulk creation of Keycloak realms, clients, roles, themes, and users during environment setup. It is packaged as a Python script in a Docker image and deployed via a Helm chart. The tool is fully idempotent — repeated runs leave existing resources untouched. Client secrets are auto-generated and stored as Kubernetes secrets so that downstream module Helm charts can consume them without receiving secrets as install-time parameters. Configuration is entirely caller-supplied via `values.yaml` under a `realms` key; the chart ships with no defaults, ensuring parent chart overrides fully replace rather than merge configuration.

## Key claims

- The tool creates Keycloak realms, OIDC clients, client roles (including composite roles), login/admin themes, and users from a single `values.yaml` configuration.
- Client secrets for confidential clients are generated automatically and stored as Kubernetes secrets in the installation namespace; no manual secret passing is required at module install time.
- The operation is idempotent: existing realms, clients, roles, secrets, themes, and users are not modified on re-runs.
- Composite roles are created in two passes — all roles first, then composite relationships — ensuring backward compatibility with charts that pass `clientRoles` as plain strings.
- Users are created after clients and roles so that role assignments succeed; initial passwords are always marked temporary.
- Themes are applied per realm and only updated when they differ from the current Keycloak setting; available themes include `openg2p-admin`, `staff-portal`, and `g2p-advisor`.
- The Helm chart must be installed in the target namespace (e.g., `sandbox`) even if Keycloak itself runs in a different namespace, because Kubernetes secrets are created in the installation namespace.
- Uninstalling the Helm chart does not delete Keycloak realms, clients, or Kubernetes secrets — these must be removed manually.
- The Docker image is tagged by Git branch name (`docker.io/openg2p/keycloak-init:<branch-name>`) and published automatically on every push to `docker/`.
- Two CI workflows exist: one for Docker image publication, one for Helm chart publication.
- Latest stable chart version is 1.1.1 (08 May 2026), adding proper valid redirect URL support.

## Terminology introduced

- **keycloak-init** — the OpenG2P tool (Python script + Docker image + Helm chart) for automated Keycloak realm and client bootstrap.
- **composite roles** — Keycloak client roles that aggregate other roles; supported as objects with a `composites` list alongside simple string role definitions.
- **confidential client** — a Keycloak client with `publicClient: false` (default), which uses a client secret and enables service accounts.
- **public client** — a Keycloak client with `publicClient: true`, intended for SPAs or browser-only apps; no client secret and service accounts disabled.
- **keycloak-themes** — a separate OpenG2P image/repo (`github.com/OpenG2P/keycloak-themes`) that provides the theme assets referenced by `keycloak-init`.

## Cross-references

- Keycloak (identity and access management platform)
- keycloak-themes repository (`github.com/OpenG2P/keycloak-themes`)
- Social Registry (example client `openg2p-sr` in the staff realm)
- Superset (example client `openg2p-superset` in the staff realm)
- OpenG2P module Helm charts (consumers of the Kubernetes secrets produced by this tool)
- Rancher (mentioned as an alternative UI for managing secrets and namespaces)

## Notes for synthesis

- The tool is purely an environment bootstrap utility; it has no runtime API surface and is not a long-running service.
- The requirement to install the chart in the target namespace (not necessarily Keycloak's namespace) is a subtle but operationally important constraint worth surfacing in any entity or deployment playbook page.
- Versions 1.0.0 and 1.1.0 were both released in April 2026 within two days of each other; the user-creation feature (1.1.0) appears to have been a rapid follow-on to the stable baseline.
