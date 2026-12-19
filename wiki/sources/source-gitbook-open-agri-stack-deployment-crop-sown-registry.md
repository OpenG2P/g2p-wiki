---
title: 'Open Agri Stack Deployment: Crop Sown Registry'
type: source
slug: source-gitbook-open-agri-stack-deployment-crop-sown-registry
sources:
  - gitbook/open-agri-stack/deployment/crop-sown-registry.md
related: []
tags:
  - open-agri-stack
  - deployment
  - crop-sown-registry
  - registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: fb97204c9fb6e46d185dc5e884e28a8f5a62115860112353f4ab5e233291451d
source_urls:
  - >-
    https://docs.openg2p.org/latest/open-agri-stack/deployment/crop-sown-registry
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/crop-sown-registry.md`, part of the Open Agri Stack deployment guide (Step 1 of the install sequence, within the Crops Department namespace).

## Summary

This page is a deployment step guide for installing the Crop Sown Registry as the first step in the Open Agri Stack install sequence. It references the Crop Sown Registry's own deployment guide and Rancher-specific guide for the actual install procedure, but provides the override configuration values required when deploying within the Open Agri Stack topology. Key configuration decisions include setting the Commons Services Exchange Role to "department", disabling the Partner Consent Portal, and enabling the Registry Connector (ingestion gateway). The connector uses a dedicated Redis database (database 1) to isolate its task queue from the registry's own tasks (database 0), and its records will be rejected if Verify Partner Signature is enabled because the connector does not yet sign records correctly. Post-install verification includes checking for the partner search URL used by the Composite and confirming Partner Management serves the Composite's key.

## Key claims

- Crop Sown Registry deployment is Step 1 of the Open Agri Stack install sequence, performed in the Crops Department's namespace (example: `dept1`).
- Commons Services must be configured with Exchange Role set to "department" for the Consent Manager.
- Exchange Domain for Commons Services should be left empty when the Exchange is at `agrix.<parent domain>`; otherwise the separate-cluster domain must be specified.
- Partner Consent Portal should be set to "No" (the default) in Commons Services.
- The Registry Connector (ingestion gateway) is enabled by default and runs at `<release>-connector.<domain>`.
- The connector queues work in the registry's own Redis at database 1; the registry's own tasks use database 0, ensuring different registries' connectors never share a queue.
- Records pushed by the connector are refused while Verify Partner Signature is on, because the connector does not currently sign records as the partner API expects.
- Sample data (Load Sample Data, Load sample crop seasons) should only be enabled for demos.
- The partner search URL for the Composite is `https://csr-partner-api.dept1.openg2p.org/dci/registry/sync/search`.
- After Exchange installation, Partner Management serves the Composite's key at `https://partner-management-partner-api.dept1.openg2p.org/keys/PARTNER_AGRI_COMPOSITE`.

## Terminology introduced

- **Crop Sown Registry (CSR)** — a registry component tracking crop sowing records, deployed under the Open Agri Stack with the release name `csr` by convention.
- **Registry Connector** — the ingestion gateway bundled with the Crop Sown Registry install; sits at `csr-connector.<domain>` and queues work into Redis database 1.
- **Exchange Role** — a Commons Services configuration field that determines how the Consent Manager Exchange is treated; set to "department" for Crops Department installs.
- **Composite** — a combined/federated search endpoint across the Open Agri Stack registries; uses the partner search URL of each individual registry.
- **Verify Partner Signature** — a partner API security check that the connector does not yet satisfy; must be disabled for the connector to push records successfully.
- **Sample crop seasons** — demo data tied to the sample people loaded via the Commons Services "Load Sample People" option.

## Cross-references

- Open Agri Stack deployment guide (README, install steps, example topology)
- Crop Sown Registry product deployment guide
- Crop Sown Registry Rancher deployment guide
- Commons Base and Commons Services (installed as part of Crop Sown Registry install)
- Farmer Registry (referenced for the same key-verification troubleshooting pattern)
- Open Agri Stack Exchange (separate-clusters variant)
- Partner Management service (serves Composite's public key)
- DCI registry sync/search protocol (used by the Composite)

## Notes for synthesis

- The connector's inability to sign records when Verify Partner Signature is on is a known limitation flagged inline; this is a gap worth tracking if the registry connector is documented elsewhere with a resolution.
- The Redis database assignment (registry tasks on DB 0, connector tasks on DB 1) is an architectural isolation decision that entity or concept pages for the Registry Connector or Commons Services should capture.
- Sample data steps are identical in structure to the Farmer Registry deployment guide — may warrant a shared note in an entity or concept page about demo data conventions.
