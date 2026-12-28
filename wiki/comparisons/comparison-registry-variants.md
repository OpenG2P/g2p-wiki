---
title: 'Registry Variants — Farmer, Disability, Agents, Crop Sown'
type: comparison
slug: comparison-registry-variants
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/docs/seeding-vs-configuration-analysis.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/disability-registry/README.md
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
  - raw/repos/agents-registry/README.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/app-readme.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
related:
  - entity-farmer-registry
  - entity-disability-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - concept-registry-thin-overlay-pattern
  - concept-openg2p-modules
tags:
  - registry
  - comparison
  - farmer
  - disability
  - agents
  - crop-sown
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/docs/seeding-vs-configuration-analysis.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Purpose

This page compares the four domain-specific registry variants shipped with the OpenG2P platform — Farmer, Disability, Agents, and Crop Sown — across architecture pattern, subject model, analytics surface, standards alignment, and integration choices. All four use the [[concept-registry-thin-overlay-pattern]].

## Cluster

- [[entity-farmer-registry]] — agricultural population registry; individual or household farmer subject; tracks land parcels, crops, cooperative membership; VC issuance via agent portal; Superset dashboards + three-level geo maps.
- [[entity-disability-registry]] — SPDCI-compliant individual-subject registry of persons with disability; nine registers mapping to DO.DR.01–10; unmet support need as the central operational question; disability-specific DCI endpoints; two-level geo maps.
- [[entity-agents-registry]] — institutional registry of field agents (extension, development, animal health); assignment tracking (area + service point); training record log; VC card issuance (off by default); no consent enforcement.
- [[entity-crop-sown-registry]] — activity registry (not beneficiary registry); subject is a Cluster (farmer group); records five-stage crop season lifecycle (Plan/Prepare/Sow/Observe/Harvest); AWE-driven Cluster approval lifecycle; Superset dashboards.

## How they fit together

All four are deployed as values overlays on the shared `openg2p-registry` Helm chart. They share:
- The same multi-tier API surface (staff API, partner API, DCI search, Registry Connector for ODK Central/webhooks)
- Keycloak-based IAM wiring (staff and partner realms)
- AWE integration for record change/approval workflows
- Master Data Service (MDS/Catalogue) for all code lists (read live at runtime, not cached locally)
- Celery workers for async tasks
- db-seed for required configuration (register schemas, AWE policies, Superset dashboards)
- Optional agent portal for VC credential issuance

In the OpenAgriStack context, Farmer Registry and Crop Sown Registry are deployed together (each in its own department namespace) alongside the Exchange/Composite layer.

## Distinctions

| Dimension | Farmer Registry | Disability Registry | Agents Registry | Crop Sown Registry |
|---|---|---|---|---|
| **Subject type** | Individual / household farmer | Individual person with disability | Institutional field agent | Cluster (farmer group) |
| **Register count** | 4+ (farmer, land, main crops, generated) | 9 (SPDCI DO.DR.01–10) | 2 (agent record + training activity) | 2 (Cluster + crop season activity) |
| **Standard alignment** | Agriculture domain (MDS) | SPDCI disability registry standard (DO.DR, CD.DR code lists) | Agriculture domain (MDS) | Agriculture domain (MDS) |
| **Extension method** | Python package via `REGISTRY_EXTENSION_MODULE` | Python package via `REGISTRY_EXTENSION_MODULE` | Values-only overlay (no extension package) | Values-only overlay |
| **Consent enforcement** | Enabled (platform default) | Enabled (platform default) | Explicitly disabled (institutional records) | Not specified |
| **Credential issuance** | Agent portal enabled (farmer card SVG) | Not mentioned | Agent portal off by default (agent card SVG; Inji Certify + eSignet prerequisites) | Not mentioned |
| **Analytics** | Materialized views, Superset dashboards, 3-level geo maps | Materialized views (`dr_rpt_person`, `dr_rpt_support_need`), 2-level geo maps | None mentioned | Superset dashboard bundle (ZIP ConfigMap) |
| **Lockstep CI test** | Yes (`test/test_rp_pin_lockstep.py`) | Yes (`test/test_rp_pin_lockstep.py`) | Not mentioned | Not mentioned |
| **AWE integration** | Yes (change requests, intake forms) | Yes (via platform inheritance) | Yes (every agent record change routed through AWE) | Yes (Cluster approval lifecycle) |
| **Sample data** | Yes (`loadSampleData` toggle) | Not specified | Yes (`loadSampleData: true` controls AWE seeds + demo approvers) | Yes (two-stage: Cluster then activities; both toggles required) |
| **DCI extensions** | Inherited platform search | 3 disability-specific endpoints + ~27-field allow-list | Inherited platform search | Inherited platform search |
| **Identity example** | Fayda/MOSIP (Ethiopia example; UIN → FAYDA_FAN mapping) | MOSIP/national ID | National ID | N/A (Cluster ID with `CL-` prefix, 10-digit pool) |
| **Key lifecycle state** | Farmer record active/inactive via change request + AWE | SPDCI disability status codes; `has_unmet_support_need` derived flag | AWE-driven change lifecycle; service status coded from MDS | Crop season: Plan → Prepare → Sow → Observe → Harvest (append-only events) |

## Open questions

1. Does the Crop Sown Registry have a lockstep CI enforcement test (`test/test_rp_pin_lockstep.py`) similar to Farmer and Disability? Not visible in the extracted structural files.
2. Does the Agents Registry have any analytics layer (Superset dashboards or maps)? The entity page does not mention any, but the platform provides analytics infrastructure.
3. What determines whether the agent portal (VC issuance) should be enabled in the Agents Registry — is there a recommended readiness checklist beyond the stated prerequisites (Inji Certify, `agent` Keycloak realm, eSignet)?
4. The Disability Registry notes a known silent failure mode: the unmet-support-need definition appears in four places (models, section metadata, DCI templates, reporting views) and must be maintained in lockstep. Is there a CI check for this, or is it manual?
5. What is the status of the Livestock Registry mentioned in OpenAgriStack sources? Is it also a thin overlay on the registry platform, and does it have a separate repository?
