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
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: a1513684ca79d39e40f23313bcf32f312bc882fc9c4bfa1e0da97adbbb7e1a60
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/deployment-guide/keycloak/keycloak-init-automation
external_refs:
  - kind: jira
    key: G2P-4456
    url: 'https://openg2p.atlassian.net/browse/G2P-4456'
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/keycloak/keycloak-init-automation.md`, sourced from the OpenG2P documentation repository. Source code lives at https://github.com/OpenG2P/keycloak-init.

## Summary

The `keycloak-init` tool is a Python script packaged as a Docker image and Helm chart that automates idempotent creation of Keycloak realms, clients, roles, themes, and users during OpenG2P environment setup. It is driven entirely by a `realms` key in `values.yaml` with no built-in defaults, so the calling chart fully controls configuration. Generated client secrets are stored as Kubernetes Secrets in the installation namespace so that module Helm charts can read them without passing secrets as install parameters. The tool is idempotent: re-running it leaves existing realms, clients, roles, secrets, themes, and users unchanged.

## Key claims

- The tool creates Keycloak realms if they do not exist and leaves them untouched if they do.
- Client secrets are auto-generated (unless explicitly provided) and stored as Kubernetes Secrets in the installation namespace, enabling downstream Helm charts to consume them without inline secret parameters.
- Composite client roles are supported: roles are created in a first pass, then composite relationships are established in a second pass, maintaining backward compatibility with simple string role lists.
- Themes (`loginTheme`, `adminTheme`) are applied per realm and updated only when they differ from the current Keycloak setting.
- Users are created after clients and roles to ensure role assignments succeed; if a user already exists, creation is skipped.
- Initial user passwords are always set as temporary, requiring a password change on first login.
- The Helm chart ships with no default realms or clients — all configuration must be supplied by the caller, preventing accidental merge of defaults with overrides.
- Clients are confidential (`publicClient: false`) by default; setting `publicClient: true` disables client secrets and service accounts (intended for SPAs).
- Uninstalling the Helm chart does **not** remove realms, clients, or Kubernetes Secrets — cleanup must be performed manually.
- The Docker image tag corresponds to the Git branch name; CI publishes on every push to the `docker/` directory.
- Helm chart changelog starts at version 1.2.0 (2026-09-01); earlier versions back to 0.0.0-develop (Mar 2026) are listed in the documentation.

## Terminology introduced

- **keycloak-init** — the OpenG2P tool (Python script + Docker image + Helm chart) for automated, idempotent Keycloak configuration.
- **realms key** — the top-level `values.yaml` key under which all realm and client configuration is declared for the keycloak-init chart.
- **publicClient** — Helm/YAML parameter controlling whether a Keycloak client is confidential (default, `false`) or public (`true`, for SPAs).
- **clientRoleMappings** — user configuration field mapping client IDs to lists of client roles to assign to a user.
- **composite roles** — Keycloak roles that contain other roles; supported via an object format with a `composites` list.
- **openg2p-admin** — an OpenG2P-branded Keycloak login and admin theme applied to the master realm.
- **staff-portal** — a Keycloak login and admin theme for the staff realm.
- **g2p-advisor** — a Keycloak login-only theme for the G2P Advisor application.
- **keycloak-themes** — a companion OpenG2P repository/image that provides installable Keycloak themes.

## Cross-references

- Keycloak (identity provider used across OpenG2P deployments)
- Social Registry (`openg2p-sr` client referenced in example configuration)
- Superset (`openg2p-superset` client referenced in example configuration)
- Staff Portal (realm and theme referenced throughout)
- G2P Advisor (login theme `g2p-advisor` listed as an available OpenG2P theme)
- keycloak-themes repository (https://github.com/OpenG2P/keycloak-themes) — provides theme images consumed by keycloak-init
- Helm chart publishing and versioning infrastructure (https://openg2p.github.io/versions/keycloak-init/)
- Rancher (mentioned as an alternative to CLI for secret creation and cleanup)

## Notes for synthesis

- The document references Helm chart version 1.2.0 dated 2026-09-01 as the start of the changelog, with the page itself apparently updated after that date — changelog URL should be verified for completeness during future synthesis.
- The installation note states secrets are created in the same namespace where the Helm chart is installed, which may differ from where Keycloak itself runs. This cross-namespace secret topology is worth capturing in any entity page for the deployment infrastructure.
- The `keycloak-init` tool is distinct from Keycloak itself and from the `keycloak-themes` image; a future entity page should disambiguate these three components clearly.
- No mention of how existing client secrets are rotated — idempotency means secrets generated on first run are never refreshed unless deleted manually. This is a potential operational gap worth flagging.
- The local test environment uses Keycloak 24.0.5 in dev mode, which may differ from production versions; synthesis passes should note this when discussing version compatibility.

## Links in the source

- [https://github.com/OpenG2P/keycloak-init](https://github.com/OpenG2P/keycloak-init/tree/develop)
- [1.1.1](https://github.com/OpenG2P/keycloak-init/tree/v1.1.1)
- [1.1.0](https://github.com/OpenG2P/keycloak-init/tree/1.1.0)
- [1.0.0](https://github.com/OpenG2P/keycloak-init/tree/1.0.0)
- [tests/local_clients.yaml](https://github.com/OpenG2P/keycloak-init/blob/develop/tests/local_clients.yaml)
