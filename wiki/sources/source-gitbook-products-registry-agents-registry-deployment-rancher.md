---
title: 'Agents Registry: Deploying on Rancher'
type: source
slug: source-gitbook-products-registry-agents-registry-deployment-rancher
sources:
  - gitbook/products/registry/agents-registry/deployment/rancher.md
related: []
tags:
  - agents-registry
  - deployment
  - rancher
  - kubernetes
  - helm
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: b1fcd4826b65be3bcf471eb3499a33a7a9a5e35300e5e06cf9693496470c29d6
source_urls:
  - https://docs.openg2p.org/products/registry/agents-registry/deployment/rancher
---
## Origin

GitBook page at `gitbook/products/registry/agents-registry/deployment/rancher.md`, part of the Agents Registry deployment documentation under OpenG2P Products.

## Summary

This page provides step-by-step instructions for installing the Agents Registry from the OpenG2P Helm catalogue inside Rancher. It covers prerequisites (Kubernetes cluster, commons-base and commons-services including Master Data with the agriculture domain, AWE, and Partner Management), the Helm install procedure, the key choices the operator must make during the form-based install, sample data options for demos, post-install verification steps, staff access and IAM setup, the agent intake and approval flow via AWE, and the uninstall script. The page distinguishes between demo and production installs, warning that demo namespaces must never be promoted to production.

## Key claims

- commons-services must have Master Data with the `agriculture` Dataset Theme loaded; without it, dropdowns are empty and all trainings are rejected.
- Master Data must hold the `AGENT_*` coded lists; older openg2p-data seeds may lack them and require re-loading the country pack.
- Rancher's default Helm timeout of 600 seconds is often too short for a first install; the page recommends setting it to 1200 seconds.
- An install is considered successful only when the app shows **Deployed** AND every Job shows **1/1**; **Deployed** alone is insufficient because Helm does not wait for seed/registration/sanity Jobs.
- The Registry Connector queues its work in the registry's own Redis (database 1; registry tasks use database 0), ensuring connectors of different registries never share a queue.
- Records pushed by the Registry Connector are refused while **Verify Partner Signature** is on, because the connector does not yet sign them in the way the partner API checks.
- **Load Templates to Object Store** (versions ≤ 0.0.0-develop.7) must be off for the Agents Registry; db-seed fails if turned on because this registry ships no templates.
- **Enforce Consent** must be off; the Agents Registry shares no records and has no data scopes.
- Sample data is scoped to the country pack matching the installed Master Data geography; if no pack matches, db-seed stops and the release fails.
- Agent IDs are deterministic across reinstalls: they are composed of the agent's area code plus a sequence number.
- The `<release>-activity-samples` Job fails the entire release if sample trainings cannot be loaded (e.g., no sample agents present).
- AWE is used for approvals; without sample data, no approval policies exist and new agents are rejected until policies are configured manually.
- `helm uninstall` alone leaves the database, PVCs, and IAM rows; a dedicated `uninstall-registry.sh` script handles full cleanup.
- Verifiable credential issuance requires Inji Certify (commons layer), the Keycloak `agent` realm, and an eSignet national ID login; it is off by default.
- Hostname convention changed in a recent platform version: older versions prefixed hostnames as `staff-<release>…`, `partner-<release>…`, etc.; current convention is `<release>-staff-api…`, `<release>-partner-api…`, etc.

## Terminology introduced

- **Agents Registry** — an OpenG2P registry variant whose records are agents (e.g., agricultural extension workers), not beneficiaries.
- **commons-base / commons-services** — shared platform Helm charts that must be installed before any registry; commons-services provides Master Data, AWE, and Partner Management.
- **AWE (Approval Workflow Engine)** — the platform service used to route new agent registrations and change requests through multi-stage approvals.
- **Partner API** — the registry's inbound API for external systems (e.g., a learning platform) sending signed data such as trainings.
- **Registry Connector** — the platform's ingestion gateway; bridges ODK Central, webhooks, and event buses into the partner API.
- **Activity register** — a registry feature for tracking structured activities (here: trainings and certifications) linked to agent records.
- **openg2p-data** — the GitHub repository holding country packs, sample agents, and seed data consumed by db-seed.
- **db-seed Job** — the Helm install Job that seeds the registry's configuration, approval policies, and (optionally) sample records.
- **Agent ID** — a unique identifier issued by the ID Generator service; composed of the agent's area code and a sequence number.
- **Agent Portal** — a self-service portal for agents to access their own records and verifiable credentials (only active when VC issuance is enabled).
- **iam-register Job** — the Helm install Job that registers the application, its roles, and permissions with the IAM service.
- **Country Pack** — a dataset in Master Data that provides geography, coded lists, and sample records for a specific country (e.g., `ETH`).

## Cross-references

- Agents Registry (product overview and README)
- OpenG2P Commons Helm Chart (commons-base and commons-services deployment)
- Master Data service (part of commons-services)
- AWE (Approval Workflow Engine)
- Partner Management (commons-services component)
- Registry Connector
- ODK Central
- Inji Certify (VC issuance, commons layer)
- eSignet (national ID login for VC issuance)
- IAM service (role and permission management)
- Keycloak (`staff` and `agent` realms)
- OpenG2P Farmer Registry (referenced for DCI search result template as a contrast example)
- openg2p-data repository (country packs and sample data)

## Notes for synthesis

- The page refers to an "Open Agri Stack" deployment guide for context on Rancher timeout and successful install checks; this appears to be a sibling product that shares deployment infrastructure with the Agents Registry.
- The distinction between the Registry Connector not yet signing records while Verify Partner Signature is on represents a known limitation or in-progress feature; synthesis of an entity page for the Agents Registry or Registry Connector should flag this.
- Hostname naming convention changed between platform versions (old: `staff-<release>…` vs new: `<release>-staff-api…`); this is a potential source of confusion for operators and worth surfacing in an entity page.
- The statement that the `<release>-db-seed` image fetches openg2p-data at build time (not at install time) means sample data is pinned to the build date, not the install date — a subtle operational constraint worth noting in entity or playbook pages.
- Load Sample Data and Load Sample Trainings are explicitly forbidden in production, with a danger-level warning; a playbook covering production deployment of the Agents Registry should enforce this as a pre-flight check.

## Links in the source

- [openg2p-data](https://github.com/OpenG2P/openg2p-data)
