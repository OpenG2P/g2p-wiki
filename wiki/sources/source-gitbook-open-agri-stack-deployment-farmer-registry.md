---
title: 'Open Agri Stack Deployment: Farmer Registry'
type: source
slug: source-gitbook-open-agri-stack-deployment-farmer-registry
sources:
  - gitbook/open-agri-stack/deployment/farmer-registry.md
related: []
tags:
  - open-agri-stack
  - farmer-registry
  - deployment
  - commons-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 8d1c4e22734928b7fc3b67aaab7accbbdddff15cc3d3d6c658b73de47694c7ff
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/deployment/farmer-registry
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/farmer-registry.md`, part of the Open Agri Stack deployment guide (Step 1 of the Agriculture Department install sequence).

## Summary

This page describes how to install the Farmer Registry as the first step in an Open Agri Stack deployment, within an Agriculture Department namespace. It defers to the Farmer Registry's own deployment guide for base procedure and specifies the overrides required for the agri-stack context: the Commons Services Exchange Role must be set to `department`, the Partner Consent Portal must be disabled, and the Registry Connector must be enabled. The connector queues work in the registry's own Redis instance (database 1, separate from the registry's own task queue on database 0) to prevent queue sharing across registries. A known limitation is that the connector cannot currently sign records in the way the partner API's Verify Partner Signature check expects, so that check must remain off for the connector. Post-install verification confirms the partner search URL and that Partner Management can serve the Composite's public key.

## Key claims

- Farmer Registry installation installs Commons Base, Commons Services, and the Farmer Registry itself.
- Commons Services must be configured with Exchange Role = `department` for the agri-stack topology.
- Exchange Domain for Commons Services should be left empty when the Exchange is hosted at `agrix.<parent domain>`; otherwise the Exchange's explicit domain must be set.
- Partner Consent Portal should be set to **No** (the default) during this install step.
- The Registry Connector (ingestion gateway) must be enabled; it is on by default and runs at `fr-connector.<domain>`.
- The connector uses Redis database 1 on the registry's own Redis instance; the registry's own task queue uses database 0, so connectors of different registries never share a queue.
- Records pushed by the connector are refused while **Verify Partner Signature** is enabled because the connector does not sign records in the format the partner API expects.
- The partner search URL for use in the Composite is `https://fr-partner-api.<namespace>.openg2p.org/dci/registry/sync/search`.
- After installing the Exchange, Partner Management should serve the Composite's key at `/keys/PARTNER_AGRI_COMPOSITE`.
- If Partner Management cannot serve the key, the cause is either Exchange Role not set to `department`, or Partner Management unable to reach the Composite's JWKS endpoint.

## Terminology introduced

- **Exchange Role** — a Commons Services configuration field that declares the deployment's role in the consent exchange topology; `department` is the value for an Agriculture Department install.
- **Exchange Domain** — a Commons Services field specifying the consent exchange host; left empty when the Exchange is at the default `agrix.<parent domain>` subdomain.
- **Registry Connector** — the ingestion gateway component installed alongside the Farmer Registry, responsible for queuing inbound data for the registry.
- **Composite** — a component in the Open Agri Stack that aggregates data across registries; referenced here as the consumer of the Farmer Registry's partner search URL and the entity whose public key is served by Partner Management.
- **Verify Partner Signature** — a partner API security setting that rejects records not carrying a valid partner signature; must be off for the connector to push records.

## Cross-references

- Farmer Registry (product and its own deployment guide)
- Commons Base
- Commons Services
- Open Agri Stack Exchange
- Partner Management
- DCI registry sync/search protocol
- Redis (used for connector task queuing)

## Notes for synthesis

- The connector's inability to sign records in the partner API's expected format is called out as a known limitation; this may be a temporary gap worth flagging in an entity page for the Registry Connector or Farmer Registry.
- The Redis database allocation (registry tasks on DB 0, connector tasks on DB 1) is a subtle operational detail not derivable from the chart defaults alone — worth surfacing in an entity page for the Farmer Registry or Commons Services.
- The document assumes a specific example topology (`trial` namespace, `agrix.<parent domain>`) but instructs readers to substitute their own values; synthesis should not treat these example values as canonical.
