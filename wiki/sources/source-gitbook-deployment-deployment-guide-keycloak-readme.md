---
title: Keycloak Deployment Guide Overview
type: source
slug: source-gitbook-deployment-deployment-guide-keycloak-readme
sources:
  - gitbook/deployment/deployment-guide/keycloak/README.md
related:
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - keycloak
  - identity-provider
  - oidc
  - deployment
  - authentication
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: aa82c931e2eb3afc440bc3152b231c20315df9e5d5497a63bea1f8f5388644a8
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/keycloak
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/README.md` — the index page for the Keycloak section of the OpenG2P deployment guide.

## Summary

This source introduces the Keycloak deployment guides for OpenG2P environments. Keycloak serves as the identity provider (IdP) for OpenG2P application modules — not for cluster management. It is installed as part of the commons/environment stage and issues OIDC clients, realms, and user accounts for modules including Registry, PBMS, SPAR, eSignet, and the Staff Portal. One Keycloak instance is deployed per environment, accessible at `keycloak.<environment-domain>`. Rancher, the cluster-management UI, uses local authentication entirely separate from this Keycloak.

## Key claims

- Keycloak is the IdP for OpenG2P application modules (Registry, PBMS, SPAR, eSignet, Staff Portal, etc.), not for Rancher.
- Keycloak is installed by the environment stage as part of commons.
- One Keycloak instance exists per environment, reachable at `keycloak.<environment-domain>`.
- Keycloak issues OIDC clients, realms, and user accounts for OpenG2P modules.
- Rancher uses local authentication; its admin users are created directly in Rancher with no SSO through this Keycloak.

## Terminology introduced

- **commons** — the environment-stage deployment bundle that includes Keycloak among other shared infrastructure components.
- **environment domain** — the per-environment base domain under which Keycloak and other OpenG2P services are reachable.

## Cross-references

- Registry
- PBMS (Payments and Beneficiary Management System)
- SPAR
- eSignet
- Staff Portal
- Rancher (cluster-management UI)
- Keycloak (identity provider)

## Notes for synthesis

This is a brief index/intro page with no detailed configuration content. The substantive guides are in sub-pages not included here. The explicit distinction between the apps' Keycloak and Rancher's local auth is a useful architectural clarifier worth surfacing in any entity page for Keycloak or the deployment layer.
