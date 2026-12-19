---
title: Domain Registry Variants — Comparison
type: comparison
slug: comparison-registry-variants
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/agents-registry/README.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
  - raw/repos/disability-registry/README.md
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
related:
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-disability-registry
  - entity-registry-platform
  - concept-registry-thin-overlay
  - concept-openg2p-modules
  - comparison-openagristack-architecture
tags:
  - registry
  - comparison
  - farmer
  - agents
  - disability
  - crop-sown
  - domain-extension
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Purpose

What are the OpenG2P domain registries, how do they differ in subject, purpose, and architecture, and what distinguishes each from the others?

## Cluster

- [[entity-farmer-registry]] — individual farmers and their land holdings; includes crop commodity declarations and cooperative membership; most feature-complete domain extension
- [[entity-agents-registry]] — field agents (extension agents, development agents, animal health workers) and their assignments, qualifications, and training records
- [[entity-crop-sown-registry]] — crop season activities by farmer cluster; an **activity registry** (not a person registry); tracks plan-prepare-sow-observe-harvest lifecycle per plot per season
- [[entity-disability-registry]] — persons with disability; individual-subject only; maps to SPDCI DO.DR.01–DO.DR.10 data objects; includes five support sub-registers

All four use the [[concept-registry-thin-overlay]] pattern: zero Helm templates, values overlay over `openg2p-registry` subchart, CI-enforced lockstep versioning.

## How they fit together

All four share the same platform infrastructure via [[concept-registry-thin-overlay]] — same API shape, same IAM model, same AWE integration, same db-seed machinery. Within the OpenAgriStack deployment, Farmer Registry, Crop Sown Registry, and Agents Registry are three co-deployed registries the Exchange/Composite queries together to build a consolidated farmer profile ([[comparison-openagristack-architecture]]).

The [[entity-bene-360-api]] response schema treats these as distinct `registries[]` entries in the aggregated response — a Farmer Registry entry and a Crop Sown Registry entry can appear side by side for the same beneficiary.

**Shared dependencies across all four:**
- Code lists read from Master Data at runtime (no local seeding — see [[concept-master-data-service-pattern]])
- AWE for change request / approval workflows
- Keycloak for IAM
- Superset dashboards backed by materialized PostgreSQL views, refreshed by CronJob

## Distinctions

| Dimension | Farmer Registry | Agents Registry | Crop Sown Registry | Disability Registry |
|---|---|---|---|---|
| **Subject type** | Individual / household | Individual institutional actor | Cluster (farmer group) | Individual person |
| **Primary use** | Beneficial ownership, eligibility basis | Staff tracking, credential issuance | Agricultural activity monitoring | Support needs assessment |
| **DCI alignment** | G2P Connect / DCI search | DCI-style (no SPDCI mapping) | DCI-style ingest | SPDCI DO.DR.01–10 |
| **Consent enforcement** | On (platform default) | **Off** (institutional records) | On (platform default) | On (platform default) |
| **VC issuance** | Yes (farmer-card.svg) | Yes (agent-card.svg, off by default) | No | No |
| **Extra API endpoints** | None | None | None | 3 SPDCI DR partner endpoints |
| **Reporting complexity** | 4 materialized views, 3 geo levels | Minimal | Minimal | 2 hand-written + generated views |
| **Activity lifecycle** | Person-level record states | AWE-driven service status | 5 activity stages per plot/season | SPDCI disability + 5 support domains |

**Farmer Registry** is the most mature domain extension: richest reporting layer (3 geographic levels, commodity maps), clearest lockstep versioning rationale, explicit seeding-vs-configuration analysis document.

**Agents Registry** is unique in disabling consent enforcement — the only domain registry that does so. It also has the most explicit statement of VC issuance infrastructure requirements (Inji Certify, `agent` realm, eSignet) gated behind a flag.

**Crop Sown Registry** is unique in that its registrant is a *Cluster* (a group entity), and its records are timestamped activity events rather than persistent person-level records. It has the most explicit ODK Central integration via the Registry Connector.

**Disability Registry** is unique in adding new API endpoints to the platform (3 SPDCI-specific DCI routes in `partner_api/dr_controller.py`), being the only domain registry explicitly mapped to an international standard (SPDCI), and having the most complex "unmet need" logic maintained in lockstep across four code locations.

## Open questions

- **National Social Registry**: [[entity-national-social-registry]] appears as a modified entity file but was not included in this synthesis pass. It likely follows the same thin-overlay pattern but with a generalist population scope.
- **CSR (Community Social Registry)**: Referenced in Agents Registry source but not included as an entity page in this pass.
- **Credential issuance infrastructure**: The agent-card VC path requires Inji Certify and eSignet. It is unclear from available sources whether this is deployed in any existing production installation or remains a roadmap feature gated behind `agentPortalEnabled`.
- **Disability Registry vs SPDCI completeness**: The entity page notes that CD.DR.14 "Expired" code appears in search responses only when stored status is explicitly `EXPIRED` — a known gap where the Jinja template renderer cannot compute live expiry. It is unclear whether a remediation path has been agreed beyond the current workaround endpoint.
