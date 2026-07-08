---
title: Keycloak Init Automation
type: source
slug: source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation
sources:
  - gitbook/deployment/deployment-guide/keycloak/keycloak-init-automation.md
related:
  - entity-keycloak-init
  - entity-openg2p-deployment
tags:
  - keycloak
  - deployment
  - iam
  - automation
  - helm
  - kubernetes
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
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

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-init-automation.md`, documenting the `keycloak-init` tool from the OpenG2P GitHub repository.

## Summary

The `keycloak-init` tool automates bulk creation of Keycloak realms and clients during environment setup. It is implemented as a Python script packaged as a Docker image and deployed via a Helm chart on Kubernetes. The tool is fully idempotent — re-running it leaves existing realms, clients, roles, secrets, themes, and users untouched. Client secrets are auto-generated and stored as Kubernetes secrets so that module Helm charts can consume them without receiving secrets as explicit parameters. Versions 1.0.0 through 1.1.1 were released between April and May 2026, with user creation and role assignment added in 1.1.0.

## Key claims

- The Helm chart ships with no default realms or clients; all configuration is supplied by the caller under the `realms` key in `values.yaml`.
- Realms are created if they do not exist; existing realms are left untouched (idempotent).
- Client secrets for confidential clients are auto-generated and stored as Kubernetes Secrets in the installation namespace; public clients (`publicClient: true`) do not receive a secret and have service accounts disabled.
- Client roles support simple strings and composite role objects; composite relationships are established in a second pass after all roles are created.
- Users are created with temporary passwords and must change their password on first login; if a user already exists, creation is skipped.
- Login and admin themes can be applied per realm; themes are only updated when they differ from the current Keycloak setting.
- The Helm chart must be installed in the target namespace (e.g., `sandbox`) regardless of where Keycloak itself runs, because Kubernetes secrets are created in that namespace.
- Uninstalling the Helm chart does not remove Keycloak realms, clients, or Kubernetes secrets — these must be deleted manually.
- The Docker image is tagged by Git branch name and published to `docker.io/openg2p/keycloak-init:<branch-name>` via a GitHub Actions workflow.
- A Docker Compose test setup under `tests/` supports local verification against a real Keycloak 24.0.5 instance.

## Terminology introduced

- **keycloak-init** — the OpenG2P tool (Python script + Docker image + Helm chart) for automated, idempotent Keycloak realm and client provisioning.
- **composite roles** — Keycloak client roles that aggregate other roles; defined in `keycloak-init` config as an object with a `composites` list rather than a plain string.
- **openg2p-admin** — OpenG2P-branded Keycloak login and admin theme applied to the master realm.
- **staff-portal** — Keycloak login and admin theme for the staff realm.
- **g2p-advisor** — Keycloak login-only theme for the G2P Advisor product.

## Cross-references

- Keycloak (external IdP used across the OpenG2P stack)
- keycloak-themes repository (`github.com/OpenG2P/keycloak-themes`) — provides the theme images consumed by this tool
- Social Registry (`openg2p-sr` client example in the docs)
- Superset (`openg2p-superset` client example in the docs)
- OpenG2P staff portal (referenced via `staff-portal` theme and example client roles)

## Notes for synthesis

- The `realms` key design (no defaults, caller supplies everything) is a deliberate override-safety pattern worth capturing in entity or deployment pages covering Keycloak integration.
- The split between the installation namespace and Keycloak's own namespace is a subtle operational constraint that has caused confusion historically — worth flagging in any deployment entity page.
- Helm chart versions 1.0.0 and 1.1.0 were released just two days apart (17 and 19 April 2026), suggesting rapid iteration; version 1.1.1 adds a redirect URI fix (Jira G2P-4456).
