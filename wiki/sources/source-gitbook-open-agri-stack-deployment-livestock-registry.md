---
title: 'Open Agri Stack Deployment: Livestock Registry'
type: source
slug: source-gitbook-open-agri-stack-deployment-livestock-registry
sources:
  - gitbook/open-agri-stack/deployment/livestock-registry.md
related: []
tags:
  - open-agri-stack
  - livestock-registry
  - deployment
  - rancher
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e97ac404bca57498bee6061cd0db4e383f269fda47ef730420ed8775bfcd368a
source_urls:
  - >-
    https://docs.openg2p.org/latest/open-agri-stack/deployment/livestock-registry
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/livestock-registry.md`, part of the Open Agri Stack deployment section.

## Summary

This page is a deployment guide for installing the Livestock Registry as Step 1 of the Open Agri Stack install sequence, within the Livestock Department's namespace (example: `dept1`). The registry is optional — without it the `loan-profile` use case still functions, but its `livestock` data source returns nothing. Installation re-uses Commons Base and Commons Services already present from the Crop Sown Registry deployment, requiring only that Commons Services has AWE enabled and the `agriculture` domain loaded in Master Data. After installation, the registry exposes a DCI sync-search partner API endpoint that the Composite registry queries as one of its data sources.

## Key claims

- The Livestock Registry is Step 1 of the Open Agri Stack install steps, deployed in the same namespace (`dept1`) as the Crop Sown Registry.
- The registry is optional; omitting it causes the `loan-profile` use case's `livestock` source to answer empty rather than failing the entire flow.
- When deploying beside the Crop Sown Registry, Commons Base and Commons Services from that deployment can be reused; Commons Services must have **Install AWE?** enabled and the `agriculture` domain loaded in Master Data.
- The chart release name determines the partner API hostname: e.g., release name `lsr` → `lsr-partner-api.<domain>`.
- Sample data (animals and events) should be loaded only for demos.
- The Livestock Registry's partner search URL follows the pattern `https://lsr-partner-api.dept1.openg2p.org/dci/registry/sync/search`.
- The Composite's scope policy for `livestock-registry` is added in `dept1`'s Partner Management as a later install step (Step 3); until then the `livestock` source answers `denied` without affecting the rest of the loan profile.
- The Composite's key can be retrieved from Partner Management via `curl … /keys/PARTNER_AGRI_COMPOSITE`.

## Terminology introduced

- **Livestock Registry** — an OpenG2P registry that holds farmer-owned animal data, deployed as part of the Open Agri Stack.
- **AWE** — a feature flag on Commons Services that must be enabled for the Livestock Registry to function; exact meaning not defined in this source.
- **Agriculture domain** — a Master Data bundle that must be loaded into Commons Services as a prerequisite.
- **loan-profile** — an Open Agri Stack use case that aggregates data from multiple registries, including an optional `livestock` source.
- **Composite** — an aggregating registry that queries the Livestock Registry (and others) via the DCI sync-search protocol.
- **PARTNER_AGRI_COMPOSITE** — the key identifier used in Partner Management for the Composite's credential.

## Cross-references

- Crop Sown Registry (sibling deployment in `dept1`, prerequisite for shared Commons Base/Services)
- Farmer Registry (referenced for a check procedure analogous to the Composite key check)
- Open Agri Stack Exchange (the Composite lives here; its install completes the Partner Management key setup)
- Open Agri Stack Sample Data page
- Livestock Registry product deployment guide (`products/registry/livestock-registry/deployment/`)
- Releasing Registry Data to the Composite (administration guide for the scope policy step)
- Commons Base and Commons Services (shared infrastructure components)

## Notes for synthesis

- The relationship between AWE, Commons Services, and the Livestock Registry's functionality is not explained in this source; synthesis of the Commons Services entity should clarify what AWE is.
- The guide uses an example topology (`dept1`, `lsr`) throughout — synthesis should not treat these as canonical names.
- The `livestock` source answering `denied` vs. answering empty are described as equivalent from the loan-profile perspective, but the mechanism (scope policy absence vs. registry absence) differs; this distinction may be worth capturing in a concept or flow page.
