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
  - kubernetes
  - oidc
  - identity
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 6a75179286b0b11c75785708ad2073ee977942cdace48fabffb3e12fb61c9207
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/keycloak-init-automation
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-init-automation.md`, documenting the `keycloak-init` tool from the OpenG2P GitHub repository at https://github.com/OpenG2P/keycloak-init.

## Summary

The `keycloak-init` tool automates bulk creation of Keycloak realms and clients during environment setup. It is implemented as a Python script packaged as a Docker image (`docker.io/openg2p/keycloak-init:<branch>`) and deployed via a Helm chart into a Kubernetes namespace. The tool is fully idempotent — re-running it does not modify existing realms, clients, roles, themes, or users. Client secrets for confidential clients are automatically generated and stored as Kubernetes secrets so that module Helm charts can consume them without receiving them as explicit parameters. Version 1.1.0 (April 2026) added user creation with role assignment; version 1.0.0 (April 2026) was the first stable release.

## Key claims

- The tool creates Keycloak realms if they do not exist; existing realms are left untouched.
- Clients are created under specified realms with OIDC settings, protocol mappers, and audience configuration.
- Client secrets for confidential clients are stored as Kubernetes secrets in the installation namespace.
- Client roles can be simple strings or composite roles (objects with a `composites` list); composite roles are created in two passes.
- Themes (`loginTheme`, `adminTheme`) can be applied per realm and are only updated when they differ from the current setting.
- Users can be created with temporary initial passwords; they are prompted to change the password on first login.
- The Helm chart ships with no default realms or clients — the calling chart must define all configuration under the `realms` key in `values.yaml`.
- The Helm chart must be installed in the same cluster and namespace where client secrets should reside, which may differ from where Keycloak itself runs.
- Uninstalling the Helm chart does not delete realms, clients, or Kubernetes secrets — these must be removed manually.
- Docker image tag corresponds to the Git branch name; CI/CD uses two GitHub Actions workflows (Docker Publish and Helm Publish).
- A local Docker Compose test setup under `tests/` runs the tool against Keycloak 24.0.5 in dev mode.
- Available OpenG2P themes: `openg2p-admin` (login + admin), `staff-portal` (login + admin), `g2p-advisor` (login only).

## Terminology introduced

- **keycloak-init** — the OpenG2P tool/chart for automated bulk Keycloak realm and client provisioning.
- **confidential client** — a Keycloak client with `publicClient: false` (default); uses a client secret and enables service accounts.
- **public client** — a Keycloak client with `publicClient: true`; used for SPAs/browser-only apps; no client secret generated.
- **composite role** — a Keycloak client role that contains other roles as children, defined via the `composites` list in configuration.
- **keycloak-themes** — a separate OpenG2P repository providing branded Keycloak login and admin themes.

## Cross-references

- Keycloak (identity provider used across OpenG2P modules)
- keycloak-themes repository (provides `openg2p-admin`, `staff-portal`, `g2p-advisor` themes)
- Social Registry (`openg2p-sr` client referenced in example configuration)
- Superset (`openg2p-superset` client referenced in example configuration)
- Rancher (mentioned as an alternative UI for creating Kubernetes secrets)
- OpenG2P Helm charts (parent charts that call keycloak-init and consume the generated Kubernetes secrets)

## Notes for synthesis

- The Helm chart version history shows rapid iteration in April 2026 (1.0.0 and 1.1.0 both released within two days), suggesting this is a recently stabilised tool.
- The requirement that the Helm chart be installed in the same namespace as the consuming modules (not necessarily where Keycloak runs) is a non-obvious deployment constraint worth surfacing in any deployment entity or concept page.
- No mention of how the tool handles partial failures (e.g., if client creation succeeds but secret storage fails); this is a potential gap for synthesis.
- The `global.keycloakBaseUrl` fallback (mentioned in the 0.0.0-develop changelog entry) is not explained in the main documentation body — its behaviour is undocumented in this source.
