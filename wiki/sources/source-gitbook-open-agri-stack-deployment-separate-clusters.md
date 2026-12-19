---
title: 'Open Agri Stack Deployment: Separate Clusters'
type: source
slug: source-gitbook-open-agri-stack-deployment-separate-clusters
sources:
  - gitbook/open-agri-stack/deployment/separate-clusters.md
related: []
tags:
  - open-agri-stack
  - deployment
  - kubernetes
  - multi-cluster
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: a0552c2cbfa37f6d83240fab99b29eff41a478aba2392cd5113a6eaa5189c9fd
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/deployment/separate-clusters'
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/separate-clusters.md`, part of the Open Agri Stack deployment section covering multi-cluster topologies.

## Summary

This page describes how the Open Agri Stack topology, originally designed with each department as a separate namespace on one cluster, translates directly to a fully separate-cluster deployment where each department and the Exchange run on their own Kubernetes clusters. The same Helm charts and configuration choices apply; the key difference is that cross-component communication must use public DNS names and trusted TLS instead of in-cluster networking. Three specific configuration overrides are needed: setting the Exchange Domain (or Composite JWKS URL) on each registry install, using public hostnames for registry search URLs in the Exchange, and providing per-credential `env`-based kubeconfig for testing since a single `kubectl` context cannot span clusters. The page also documents the four-step process for adding a new department to an already-running separate-cluster deployment.

## Key claims

- Each namespace in the single-cluster example topology maps 1:1 to a separate cluster; no chart changes are required, only configuration overrides.
- The Exchange's Composite component must reach each registry's partner API by public hostname.
- Each department's Consent Manager must reach the Exchange Consent Manager's public JWKS endpoint at `https://consent-manager-partner-api.<Exchange domain>/api/consent-manager-partner/.well-known/jwks.json`.
- Each department's Partner Management component must reach the Composite's public JWKS endpoint at `https://agri-composite-partner-api.<Exchange domain>/.well-known/jwks.json`.
- Cross-cluster connectivity requires public DNS and trusted TLS for all the above paths.
- Test configuration must use `env`-based credentials (environment variables) rather than a shared kubeconfig when clusters are separate.
- Each department may upgrade on its own schedule; after any upgrade, the end-to-end test should be run to verify the whole path.
- Adding a department to a running deployment requires four steps: install registry with `department` role, add to Composite config, release registry data to the Composite, and add to and re-run the test.

## Terminology introduced

- **Exchange Domain** — the domain name for the Exchange cluster; used as a configuration parameter when installing department registries so they can locate the Exchange's services.
- **Composite JWKS URL** — the URL from which a department's Partner Management retrieves the Composite's public signing keys; must be set explicitly when the Composite's hostname differs from the default derived from the Exchange Domain.
- **Exchange Role** — a Helm/config value set to `department` when installing a registry that belongs to a department rather than to the Exchange itself.
- **Composite** (`agri-composite-partner-api`) — the Exchange-side component that federates search across all department registries.

## Cross-references

- Open Agri Stack example topology (README.md in the deployment section)
- Farmer Registry deployment guide
- Exchange deployment guide
- Testing guide for Open Agri Stack
- Adding a registry (registries section)
- Releasing Registry Data to the Composite (administration section)
- Consent Manager (partner API, JWKS endpoint)
- Partner Management component

## Notes for synthesis

- The page treats the separate-cluster deployment as a straightforward extension of the single-cluster namespace topology, implying tight architectural symmetry between the two modes. An entity page for the Open Agri Stack deployment should capture this symmetry as a design decision.
- The JWKS URL patterns are spelled out explicitly here and are the canonical reference for cross-cluster trust establishment; they should be surfaced in any entity page covering the Consent Manager or the Composite.
- No versioning or Helm chart names are given; a synthesis pass should cross-reference the actual chart names from the registry and Exchange deployment pages.
