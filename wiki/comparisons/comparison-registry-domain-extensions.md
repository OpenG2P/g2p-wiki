---
title: Registry Domain Extensions — Comparison
type: comparison
slug: comparison-registry-domain-extensions
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/docs/seeding-vs-configuration-analysis.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/disability-registry/README.md
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
  - raw/repos/disability-registry/helm/openg2p-disability-registry/values.yaml
  - raw/repos/disability-registry/helm/openg2p-disability-registry/app-readme.md
  - raw/repos/agents-registry/README.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/app-readme.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/values.yaml
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/values.yaml
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/app-readme.md
related:
  - concept-registry-platform-pattern
  - concept-openg2p-modules
  - concept-approval-workflow
  - entity-farmer-registry
  - entity-disability-registry
  - entity-agents-registry
  - entity-crop-sown-registry
tags:
  - registry
  - comparison
  - farmer
  - disability
  - agents
  - crop
  - agriculture
  - spdci
created: 2026-12-25T00:00:00.000Z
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
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/values.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/values.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/values.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/app-readme.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Purpose

This comparison answers: how do the four domain-specific OpenG2P registry overlays differ from each other, and what do they share? It is the companion to [[concept-registry-platform-pattern]], which describes the shared thin-overlay architectural pattern; this page documents per-registry distinctions that matter for implementers choosing or configuring a registry.

## Cluster

- **[[entity-farmer-registry]]** — Tracks agricultural households: individual farmers, land parcels, crop commodity declarations, and geographic assignments. The reference implementation of the platform extension pattern; design decisions here (lockstep versioning, maps-as-ConfigMap, materialised-view reporting) have been adopted by subsequent registries.
- **[[entity-disability-registry]]** — Tracks individuals with disability under the SPDCI Disability Registry data objects (DO.DR.01–10). The most analytically complex overlay, with explicit "unmet support need" tracking across five support domains (human assistance, assistive technology, medical care, housing, animal assistance).
- **[[entity-agents-registry]]** — Tracks field extension agents (extension agents, development agents, animal health workers) in agricultural programs. Institutional records managed by program staff, not user-consented data: consent enforcement is explicitly disabled.
- **[[entity-crop-sown-registry]]** — Tracks crop-season activities plot-by-plot and season-by-season. Unlike the other three, this is an **activity registry**: the registrant is a Cluster (a named farmer group), and records are timestamped lifecycle events, not identity profiles.

## How they fit together

All four registries share the same architectural foundation:

- **Same platform subchart** — each is a zero-template Helm overlay on `openg2p-registry`, inheriting the full staff API, partner API, and registry connector without forking. No custom Kubernetes templates; all customisation lives in `values.yaml` and the extension Python package.
- **Same AWE instance** — all four route change-request and intake-form approval through the shared AWE instance deployed by `commons-services`. Each registry's AWE callback secret is written to the shared AWE database by `db-seed` at install time. Sample AWE policies and demo approvers are loaded only when `loadSampleData: true`; in production, policies are configured via AWE's admin portal.
- **Same code-list mechanism** — none stores attribute code lists locally; all read from the Master Data Service (MDS) at runtime. The agriculture domain must be loaded into MDS before the Farmer Registry, Agents Registry, or Crop Sown Registry will accept records. The Disability Registry reads SPDCI code lists (CD.DR.01–15) from MDS.
- **Shared PostgreSQL** — all four land in `commons-postgresql`; each has its own database provisioned by the `postgres-init` Helm subchart pattern.

The registries do not talk to each other directly. The closest coupling is conceptual: Crop Sown Registry Clusters group farmers who are likely registered in the Farmer Registry, but this relationship is not enforced by FK — it is managed at the geographic hierarchy / Master Data level.

**Credential issuance paths diverge**: Farmer Registry includes VC issuance in its standard install (farmer-card.svg bundled). Agents Registry makes it optional — off by default, requiring Inji Certify, the `agent` Keycloak realm, and eSignet. Disability Registry and Crop Sown Registry do not expose credential issuance paths.

**Lockstep version enforcement** is confirmed in Farmer Registry and Disability Registry via a CI test (`test/test_rp_pin_lockstep.py`) that fails the build if the chart pin and the Dockerfile `ARG RP_VERSION` diverge. The same pattern is implied for Agents Registry and Crop Sown Registry (same `runAsHook: false` IAM registration pattern), but the CI test is not confirmed in their extracted structural files.

## Distinctions

| Dimension | Farmer Registry | Disability Registry | Agents Registry | Crop Sown Registry |
|---|---|---|---|---|
| **Subject type** | Individual / household | Individual only | Institutional (agent person) | Cluster (farmer group) |
| **Registry type** | Identity | Identity | Identity | Activity (event log) |
| **Register count** | ~4–5 (farmer, land, main crop, geography) | 9 (DO.DR.01–10 objects) | 2 (Agent + AgentTraining) | 2 (Cluster + CropSeasonActivity) |
| **Custom API endpoints** | None beyond platform | 3 disability-specific DCI endpoints (API.DR.05–07) | None | None |
| **Consent enforcement** | On (platform default) | On (platform default) | Off (explicitly disabled) | Not explicitly stated in source files |
| **Credential issuance** | On by default (farmer-card.svg) | Not present | Optional / off by default (agent-card.svg) | Not present |
| **Analytics surface** | 4 materialised views, 3-level maps SQL, Superset dashboards | 2 hand-written + generated views, 2-level maps (unmet-need focus), Superset dashboards | Not visible in structural files | Superset dashboards (ConfigMap ZIP); no maps SQL |
| **Lockstep CI test** | Confirmed (`test_rp_pin_lockstep.py`) | Confirmed (`test_rp_pin_lockstep.py`) | Not confirmed in extracted files | Not confirmed in extracted files |

### Farmer Registry — distinctive design decisions

The Farmer Registry is the reference implementation; its decisions set the pattern for subsequent registries.

- **Maps content as ConfigMap**: map SQL queries ship as a Helm ConfigMap rather than inside a container image. This breaks the dependency inversion that would otherwise require this chart's pipeline to track the G2P Insights (Evidence) image release cycle. The pattern was adopted by the Disability Registry.
- **Four materialised views** refreshed concurrently (`fr_rpt_farmer`, `fr_rpt_land`, `fr_rpt_farmer_main_crop`, generated entity-node views). Refresh ordering is resolved at runtime from `pg_depend`, not a hand-maintained list — the same pattern the Disability Registry adopted.
- **seeding-vs-configuration analysis** ([`docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md)): documents that what is called "seeding" in the platform naming is actually required configuration (register SQL, AWE policy, reporting views, Superset dashboards) that runs even in production. Only `load_sample_data.py` and profile images are genuinely optional demo data. Renaming is deferred to a deliberate breaking-change release.
- **Code lists fully externalised**: as of 2026-10-03 all attribute code lists are read live from MDS. The document records the transition from seeded local tables to live-fetch, explaining why no attribute tables exist in the farmer extension schema.

### Disability Registry — distinctive design decisions

- **Singular operational question**: "Who needs support they are not getting, and where are they?" Every architectural decision flows from this. The `has_unmet_support_need` derived flag and the five support sub-registers are the core domain model.
- **Unmet-need definition in four places**: the definition of "unmet" (`support_status = REQUIRED` with no matching `RECEIVING`/`RECEIVED` record) appears in models, section metadata, DCI templates, and reporting views and must be kept in lockstep. A mismatch is a known silent failure mode.
- **Three disability-specific DCI endpoints** added to the platform's partner API (additive, not fork): `get-disability-status` (live certificate-expiry evaluation — workaround for a platform template renderer gap that cannot receive the current date), `get-disability-details` (DO.DR.04), `get-disability-support` (DO.DR.05 container grouping DO.DR.06–10).
- **DCI expression search extended** with ~27 disability-specific filterable fields beyond the platform default (functional status flags, per-level geo codes).
- **pg_depend-based refresh ordering**: the refresh CronJob resolves view dependency order from PostgreSQL's `pg_depend` table rather than a hand-maintained list; this prevents silent half-refreshes when `dr_rpt_support_need` is refreshed before `dr_rpt_person`.
- **Individual-only by design**: explicitly rejects household grouping. Related persons (guardians, caregivers, emergency contacts) are recorded via the `RelatedPerson` register rather than inferred from co-residence.

### Agents Registry — distinctive design decisions

- **Consent off, signatures on**: consent enforcement is disabled because agents are institutional program records. Partner signature validation remains on so inbound data sources (learning platforms, legacy agent management systems) are authenticated. This is the only one of the four registries that explicitly disables consent.
- **Dual register in one deployment**: the Agent identity register and the AgentTraining activity register coexist in one deployment. Training records have no AWE step — they are written directly by the Celery worker, not routed through the approval workflow.
- **Credential card with photo slot blank in Phase 1**: the SVG template preserves a photo frame layout but does not populate it. The blank slot is intentional — a later phase can populate it without redesigning the card once the photo infrastructure is in place.
- **Agent Portal API off by default**: a single values override (`agentPortalApi.enabled: true`) unlocks the full VC issuance path, but this requires Inji Certify, the `agent` Keycloak realm, and eSignet — a non-trivial infrastructure addition.
- **IAM registration as Job not Hook** (`runAsHook: false`): avoids a Rancher compatibility issue where post-install hooks can fail an entire release. This same pattern is used in Farmer Registry, Disability Registry, and Crop Sown Registry.

### Crop Sown Registry — distinctive design decisions

- **Activity registry semantics**: the registrant is a Cluster, not an individual. Records are timestamped activity events (Plan, Prepare, Sow, Observe, Harvest); current state per plot per season is derived as the latest event, not stored as a single status column.
- **Two-layer sample data dependency**: `dbSeed.loadSampleData` must run first (Cluster records), then `REGISTRY_CELERY_WORKERS_ACTIVITY_LOAD_SAMPLE_DATA` can run (crop season activity records). Both toggles must be on in that order for a complete demo dataset.
- **Superset dashboard as binary ConfigMap ZIP**: dashboards are packaged as a binary ZIP delivered by a Helm hook and imported by the platform's dashboard Job at install/upgrade time. Each release gets its own named connection and titled dashboards, allowing multiple installs to coexist in one Superset instance.
- **Agriculture domain hard dependency**: every activity validation rejects records with unknown crop codes if the agriculture domain has not been loaded into Master Data. This is documented explicitly in the values comments.

## Open questions

- **Consent enforcement in Crop Sown Registry**: the entity page does not explicitly state whether partner data-sharing consent is enforced. Unlike Agents Registry (explicitly disabled) and Farmer/Disability registries (platform default: on), the Crop Sown Registry's consent posture is not confirmed in the extracted structural files.
- **Analytics for Agents Registry**: no maps SQL, dashboard ZIP, or reporting view templates are visible in the Agents Registry structural files. It is unclear whether a maps/analytics layer exists, is planned, or was deliberately omitted.
- **Lockstep CI test in Agents and Crop Sown**: the `test_rp_pin_lockstep.py` pattern is confirmed in Farmer and Disability registries but not visible in the extracted structural files for the other two.
- **Cross-registry relationship (Farmer ↔ Crop Sown)**: Cluster records in the Crop Sown Registry conceptually group farmers registered in the Farmer Registry. Whether any FK or programmatic link is maintained across these two databases is not confirmed in the source material.
