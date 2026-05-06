---
title: How to Update an Environment from One Domain to Another
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-how-to-update-an-environment-from-one-domain-to-another
sources:
  - >-
    gitbook/deployment/deployment-guide/how-to-update-an-environment-from-one-domain-to-another.md
related: []
tags:
  - deployment
  - domain
  - nginx
  - ssl
  - gateway
  - odoo
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 25f998ef9f605933c550428ea0ffa07927d8b8713880015ab594bee126e584ad
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/how-to-update-an-environment-from-one-domain-to-another
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/how-to-update-an-environment-from-one-domain-to-another.md`.

## Summary

This source describes the step-by-step procedure for migrating an OpenG2P environment from one domain to another. The process involves SSL certificate creation for the new domain, DNS mapping, Gateway reconfiguration, application upgrades via the UI, and verification of Virtual Services. Client names, Client IDs, and Client Secrets must be updated as part of the upgrade. Any old domain references in Odoo UI must also be updated manually.

## Key claims

- A new SSL certificate must be created for the new domain and applied to the Nginx server before migration.
- DNS mapping must be completed for the new domain prior to switching.
- A new Gateway must be created for the new domain in the existing environment, and the old Gateway deleted.
- Applications must be edited and upgraded through the Apps interface to apply the new domain name.
- All references to the old domain name must be removed during the upgrade.
- Client names must be updated to reflect the new domain.
- Correct Client ID and Client Secret must be configured during the upgrade step.
- After upgrade, all Virtual Services must be verified to confirm the new domain name is applied correctly.
- Old domain URLs in Odoo UI must be updated manually after the upgrade.
- The document references a migration example from the "nissa" environment to the "zanzibar" environment.

## Terminology introduced

- **Gateway** — a networking resource in the OpenG2P deployment environment that is domain-scoped; must be recreated when the domain changes.
- **Virtual Services** — post-upgrade verification targets that reflect domain routing configuration.
- **Client ID / Client Secret** — OAuth credentials that must be reconfigured during an application upgrade when the domain changes.

## Cross-references

- Nginx (web server / reverse proxy used for SSL termination)
- Odoo UI (OpenG2P application layer requiring manual domain URL updates)
- DNS mapping (prerequisite step for domain migration)
- SSL/TLS certificate management

## Notes for synthesis

- The guide is procedural and assumes a Rancher/Helm-style Apps UI for editing and upgrading applications; the exact platform is not named but implied by the UI flow described.
- No rollback procedure is described if the migration fails partway through.
- The reference screenshot (image 79) is not readable in the source text; its content cannot be captured.
