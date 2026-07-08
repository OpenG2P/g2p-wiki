---
title: How to Update an Environment from One Domain to Another
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-how-to-update-an-environment-from-one-domain-to-another
sources:
  - >-
    gitbook/deployment/deployment-guide/how-to-update-an-environment-from-one-domain-to-another.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - domain
  - nginx
  - ssl
  - gateway
  - odoo
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 25f998ef9f605933c550428ea0ffa07927d8b8713880015ab594bee126e584ad
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/how-to-update-an-environment-from-one-domain-to-another
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/how-to-update-an-environment-from-one-domain-to-another.md`, part of the OpenG2P deployment guide series.

## Summary

This page is a step-by-step operational guide for migrating an existing OpenG2P environment from one domain name to another. It covers the infrastructure changes (SSL certificate, DNS, Nginx, Gateway), the application-level upgrade procedure through the Apps UI, and post-upgrade verification steps. A reference screenshot illustrates a real migration from a "nissa" environment to a "zanzibar" environment.

## Key claims

- An SSL certificate for the new domain must be created and configured in the Nginx server before any other steps.
- DNS mapping for the new domain must be completed as a prerequisite.
- A new Gateway for the new domain must be created in the existing environment, and the old Gateway deleted.
- Applications are updated via the Apps → Edit → Upgrade flow, where all references to the old domain name are replaced with the new domain.
- Client names must be updated to reflect the new domain during the upgrade.
- Client ID and Client Secret must be correctly configured during the upgrade step.
- After upgrade, all Virtual Services must be verified to confirm the new domain name is applied correctly.
- Odoo UI requires a separate manual update wherever old URLs were configured in its domain configuration.

## Terminology introduced

- **Gateway** — a network-layer component (likely an Istio or similar service mesh gateway) associated with a domain, created and deleted per environment/domain.
- **Virtual Services** — routing rules (likely Istio VirtualServices) that must be verified post-upgrade to reflect the new domain.
- **Apps / Edit / Upgrade** — the UI workflow path used to reconfigure and redeploy OpenG2P applications within the environment management interface.

## Cross-references

- Nginx (web/reverse-proxy server used for SSL termination)
- Odoo UI (requires separate manual domain configuration update)
- Gateway and Virtual Services (service mesh components, likely Istio-based)

## Notes for synthesis

- The guide is procedural and references a screenshot (not available in text form) showing the nissa-to-zanzibar migration as a concrete example.
- "Client names", "Client ID", and "Client Secret" likely refer to Keycloak OAuth2 clients — the source does not name the identity provider explicitly.
- The separation between the Apps upgrade flow and the Odoo UI manual step implies that not all domain references are managed through a single configuration plane; synthesis passes covering deployment architecture should flag this split.
