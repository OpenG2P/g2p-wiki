---
title: 'Open Agri Stack: Exchange Deployment'
type: source
slug: source-gitbook-open-agri-stack-deployment-exchange
sources:
  - gitbook/open-agri-stack/deployment/exchange.md
related: []
tags:
  - open-agri-stack
  - deployment
  - exchange
  - composite
  - helm
  - rancher
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: d5c28e7454820bca9b9202476fe992c580c376fb9099cff60f9759361e5882d4
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/deployment/exchange'
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/exchange.md`, part of the Open Agri Stack deployment guide (step 2 of the install sequence).

## Summary

This source is a Rancher-based deployment guide for the Exchange component of the Open Agri Stack, installed in its own namespace (example: `agrix`). Three Helm charts are installed in sequence: Commons Base (`openg2p-commons-base`), Commons Services (`openg2p-commons-services`), and the Agri Stack Composite (`openg2p-agri-composite`). Key configuration decisions include enabling the Consent Manager in `exchange` role, enabling Partner Consent Portal, enabling AWE for catalogue approvals, disabling several optional services (ODK, Superset, WebSub, Verifiable Credentials), and wiring the Composite's registry search URLs to each department's public partner API endpoints. Post-install verification uses `helm list` and four `curl` probes against public endpoints.

## Key claims

- The Exchange is installed in step 2 of the install steps, in its own Kubernetes namespace (e.g., `agrix`), and may be installed before or after the registries.
- Three charts are installed in strict order with a 1200-second timeout each: Commons Base → Commons Services → Composite.
- Commons Base disables Novu and Kafka UI but keeps Kafka itself enabled.
- Commons Services sets the Consent Manager role to `exchange` and enables the Partner Consent Portal, which also creates a Keycloak realm `partner`, its client, roles, and a `partner_id` user attribute.
- AWE is kept on at the Exchange to approve Master Data catalogue changes; after install, approvers need the `MASTER_DATA_APPROVER` role.
- Superset, ODK Central, WebSub, and Verifiable Credentials (Inji Certify/Verify) are explicitly disabled at the Exchange level.
- Partner Management's catalogue source should be set to the Composite's use-case endpoint (`http://composite-api/composite/v1/use-cases`) so that policy use-case fields are validated against published use cases.
- The Composite release name must be `composite` because the Exchange Consent Manager reads templates from `http://composite-api` by default; changing the release name requires overriding `global.agriStackExchange.consentTemplateSourceUrl`.
- The Composite Partner ID defaults to `agri-composite` and must match across all installs in the topology.
- Registry search URLs in the Composite config must point to each registry's public partner API host (`<release>-partner-api.<department domain>`), not in-cluster service names.
- If the Livestock Registry URL is left empty, the `loan-profile` use case still answers but its `livestock` source reports `error`.
- If a registry is not yet installed when the Composite is deployed, the Composite installs successfully and that registry's source reports `unavailable` (or `error` on 404) until it is available.
- The internal Composite API path (`/composite/v1/internal/...`) must return HTTP 404 from outside the cluster; any other response indicates an older chart or Istio older than 1.15.
- The Partner Consent Portal is accessible at `https://partner-consent-portal.<exchange-namespace>.openg2p.org`.

## Terminology introduced

- **Exchange** — the central Agri Stack deployment that hosts the Composite, Consent Manager (in `exchange` role), and Partner Management; distinct from the department-level registry deployments.
- **Composite** (`openg2p-agri-composite`) — the chart that aggregates data from multiple registries and publishes use cases; installed at the Exchange.
- **Commons Base** (`openg2p-commons-base`) — foundational infrastructure chart (includes Kafka); installed first.
- **Commons Services** (`openg2p-commons-services`) — chart that installs Consent Manager, Partner Management, AWE, Staff Portal UI, eSignet, and other platform services.
- **AWE (Approval Workflow Engine)** — component used to route Master Data catalogue changes through an approval step; enabled at the Exchange by default.
- **Partner Consent Portal** — a Keycloak-backed portal for external partners; enabled at the Exchange, creates the `partner` realm.
- **Composite Partner ID** — a string identifier (default `agri-composite`) that must match across every install in the topology; used by departments to verify the Composite's signature.
- **Catalogue Approvals** — a Commons Services setting that controls whether Master Data changes are approved via AWE (`awe`) or via permissions within Master Data (`permission`).
- **consentTemplateSourceUrl** — Helm value in Commons Services that overrides the in-cluster URL from which the Exchange Consent Manager fetches consent templates.

## Cross-references

- Open Agri Stack architecture overview (The Exchange section)
- Open Agri Stack deployment README (install steps, example topology, settings that must agree)
- Farmer Registry deployment guide (partner API endpoint)
- Crop Sown Registry deployment guide (partner API endpoint)
- Livestock Registry deployment guide (partner API endpoint)
- Composite chart settings reference
- Composite console
- Master Data Service deployment guide (Approval through AWE)
- Production deployment guide (Exchange Consent Manager signing key, Composite production settings)
- Partner Management
- Consent Manager
- AWE admin portal
- eSignet
- Keycloak

## Notes for synthesis

- The guide is entirely procedural; it does not explain the architectural rationale for disabling certain services at the Exchange vs. at department level (e.g., why Superset is absent at the Exchange).
- The requirement that the Composite release name must be `composite` is a subtle coupling constraint — worth surfacing in an entity page on the Composite or in a cross-reference note.
- The `settings-that-must-agree-across-installs` constraint (Composite Partner ID) is referenced but the detail lives in the deployment README, not this page.
- The `partner_id` user attribute created in Keycloak's `partner` realm and its downstream use are not explained here; a synthesis pass may need to trace this through Consent Manager and Partner Management pages.
