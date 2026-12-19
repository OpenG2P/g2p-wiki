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
  - iam
  - helm
  - kubernetes
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 8d1b14091220bf91874c95df1396a4a62b229ddc8958259c3bf736b4e2eff72f
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/keycloak-init-automation
external_refs:
  - kind: jira
    key: G2P-4456
    url: 'https://openg2p.atlassian.net/browse/G2P-4456'
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-init-automation.md`, documenting the keycloak-init tool from the OpenG2P repository at https://github.com/OpenG2P/keycloak-init.

## Summary

The keycloak-init tool automates bulk creation of Keycloak realms and clients during environment setup. It is implemented as a Python script packaged as a Docker image and deployed via a Helm chart for Kubernetes environments. The tool is fully idempotent: existing realms, clients, roles, secrets, themes, and users are never modified on repeated runs. Client secrets for confidential clients are auto-generated and stored as Kubernetes secrets in the installation namespace so that module Helm charts can read them without passing secrets as parameters. Realm and client configuration is supplied entirely by the calling chart through `values.yaml`; the chart ships with no built-in defaults.

## Key claims

- keycloak-init is a Python script packaged as a Docker image (`docker.io/openg2p/keycloak-init:<branch-name>`) and a Helm chart; the image tag matches the Git branch name.
- The tool is idempotent: realms, clients, roles, secrets, themes, and users are created if absent but never modified if already present.
- Client secrets (for confidential clients) are automatically generated and stored as Kubernetes secrets in the installation namespace; the installation namespace may differ from Keycloak's own namespace.
- The Helm chart ships with no default realms or clients; all configuration is supplied via the `realms` key in `values.yaml` by the parent chart or operator.
- Three OpenG2P login/admin themes are available: `openg2p-admin` (admin console), `staff-portal` (staff portal), and `g2p-advisor` (login only); themes are sourced from the separate `keycloak-themes` image and only updated when they differ from the current setting.
- Client roles support simple string format and composite roles (a role that contains other roles); composites are created in two passes — all roles first, then relationships.
- Users can optionally be created under a realm with temporary passwords and assigned both realm-level and client-specific roles; user creation is skipped if the user already exists.
- Helm chart installation must target the namespace where client secrets should reside; a Keycloak admin secret (`keycloak-admin`) must be pre-created in that namespace.
- Uninstalling the Helm chart does not delete Keycloak realms, clients, or Kubernetes secrets — these must be removed manually.
- Two GitHub Actions workflows automate publishing: Docker Publish (on changes to `docker/`) and Helm Publish (on changes to `helm/`).
- Version history: 0.0.0-develop (Mar 2026), 1.0.0 (17 Apr 2026), 1.1.0 (19 Apr 2026, adds user creation), 1.1.1 (08 May 2026, redirect URL fix); full changelog available from 1.2.0 (2026-09-01) onward.

## Terminology introduced

- **keycloak-init**: the OpenG2P tool/Helm chart for automated, idempotent Keycloak realm and client provisioning.
- **composite role**: a Keycloak client role that contains other roles as members, enabling role aggregation.
- **confidential client**: a Keycloak OIDC client with Client Authentication enabled; generates and uses a client secret. The default for keycloak-init.
- **public client**: a Keycloak OIDC client intended for SPAs or browser-only apps; no client secret, service accounts disabled.
- **keycloak-themes**: a separate OpenG2P image/repository supplying the `openg2p-admin`, `staff-portal`, and `g2p-advisor` Keycloak UI themes.

## Cross-references

- Keycloak (identity and access management provider being configured)
- keycloak-themes (OpenG2P repository supplying theme assets referenced by this tool)
- Social Registry (cited as an example client `openg2p-sr` in a sample `values.yaml`)
- Superset (cited as an example client `openg2p-superset` in a sample `values.yaml`)
- Kubernetes Secrets (the storage target for auto-generated client secrets)
- Helm (deployment mechanism for the tool itself and for downstream module charts that consume the generated secrets)
- Docker Hub (registry where the Docker image is published)
- GitHub Actions (CI/CD for Docker and Helm publishing)

## Notes for synthesis

- The changelog is split: versions prior to 1.2.0 are documented inline in this page; from 1.2.0 onward they are hosted externally at `https://openg2p.github.io/versions/keycloak-init/CHANGELOG.html`. Synthesis passes should note this discontinuity when surfacing version history.
- keycloak-init is an infrastructure utility, not an OpenG2P application module; its entity page (if created) should be categorised as a deployment/tooling entity rather than a service or domain module.
- The page does not describe how module Helm charts discover or reference the generated Kubernetes secrets by name — a gap worth noting for any entity page covering deployment integration patterns.
