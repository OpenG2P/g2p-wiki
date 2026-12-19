---
title: Crop Sown Registry — Deploying on Rancher
type: source
slug: source-gitbook-products-registry-crop-sown-registry-deployment-rancher
sources:
  - gitbook/products/registry/crop-sown-registry/deployment/rancher.md
related: []
tags:
  - deployment
  - rancher
  - kubernetes
  - crop-sown-registry
  - odk-central
  - helm
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: d23c461656e9a262932b74fd449f509aaf003502553467f5c60cd6f833b01c35
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/crop-sown-registry/deployment/rancher
---
## Origin

GitBook page at `gitbook/products/registry/crop-sown-registry/deployment/rancher.md`, part of the Crop Sown Registry deployment documentation.

## Summary

This page is a step-by-step Rancher install guide for the Crop Sown Registry Helm chart. It documents prerequisites (commons-base, commons-services with specific services enabled), the Rancher UI install flow, and the choices an operator must make during install. It covers sample data loading (two Ethiopian clusters, sample farmers and crop seasons), optional ODK Central integration for sowing form collection, post-install verification commands and expected Job states, and a full uninstall script that removes the database, PVCs, and IAM rows while preserving shared services.

## Key claims

- commons-base and commons-services must be healthy in the namespace before installing; the registry depends on Master Data (with `ETH` country pack and `agriculture` dataset theme), AWE, Partner Management, Consent Manager, and optionally ODK Central.
- Without the `agriculture` domain loaded in Master Data, the install succeeds but every activity is rejected on its crop code.
- The Rancher **Timeout** must be set to `1200` seconds; the default of 600 is often too short for a first install.
- Helm **Deployed** status alone does not confirm a successful install; every Job (`db-seed`, `activity-samples`, `sanity`, `iam-register`) must show `1/1 Complete`.
- The ID generator and DB seed (`Enable DB Seed`) must remain on; without the seed, every DCI search fails because templates are absent.
- **Verify Partner Signature** and **Enforce Consent** are on by default; turning either off returns data unchecked or not scoped to consent.
- Sample data loads two Ethiopian clusters (`CL-4729318560` in Oromia, `CL-5863027194` in Tigray) and crop seasons for Master Data sample people; it requires the `ETH` country pack and cannot be used to bootstrap a production environment.
- ODK Central sowing integration requires: a published XLSForm with `form_id = crop_sowing` whose field paths match the registry's mapping, a Kubernetes Secret named `<release>-odk-credentials`, and a SQL update to activate the mapping for the correct ODK project ID.
- ODK submissions are pulled every five minutes; the ODK instance ID makes each pull idempotent; failed submissions land in `g2p_activity_odk_failures` and are retried without blocking others.
- The uninstall script removes the release, database, IAM rows, PVCs/PVs, labelled Secrets and ConfigMaps, but leaves shared services (Keycloak client, object-store templates, Master Data, Partner Management, Consent Manager entries) intact.
- Two YAML-only settings exist: `consentSubjectIdTypes` (mapping DCI ID type to consent subject ID type) and `REGISTRY_PARTNER_API_DCI_BULK_AGGREGATE_PARTNERS` (partners permitted to run aggregate season searches without per-farmer consent).
- A demo namespace must never be promoted to production because sample crop seasons are written through the normal write path and cannot be cleanly separated afterwards.

## Terminology introduced

- **commons-base / commons-services** — prerequisite Helm charts providing shared infrastructure; commons-services includes Master Data, AWE, Partner Management, Consent Manager, and ODK Central.
- **Master Data** — shared service providing coded field lists, geography, and sample people; controlled by Country Pack (`ETH`) and Dataset Themes (`agriculture`).
- **AWE (Approval Workflow Engine)** — shared service handling cluster registration approvals and change workflows.
- **Pinned Catalogue Release** — a registry configuration value that freezes the Master Data list versions used for a season; empty means always read latest.
- **db-seed Job** — a Kubernetes Job that seeds the registry's configuration and uploads templates to the object store; mandatory for DCI search to work.
- **activity-samples Job** — a Kubernetes Job that loads sample crop seasons; runs only when **Load sample crop seasons** is on.
- **sanity Job** — a post-install Kubernetes Job that verifies the partner API is up and serves DCI search.
- **`g2p_activity_odk_failures`** — database table where ODK submissions that fail validation are held for retry.
- **`REGISTRY_PARTNER_API_DCI_BULK_AGGREGATE_PARTNERS`** — env var controlling which partners may issue aggregate (non-per-farmer) DCI season searches and what scopes they receive.
- **consentSubjectIdTypes** — YAML-only mapping from DCI identifier type to the consent subject ID type used to look up consents.

## Cross-references

- Crop Sown Registry overview (README)
- Crop Sown Registry Deployment overview (install order, install Jobs)
- OpenG2P Commons Helm Chart
- Consent-aware data sharing feature
- Crop Sown Registry customisation (cluster approval policies)
- Activity Register feature (ODK Central pull)
- Open Agri Stack deployment notes (Rancher timeout background, successful install definition)
- Farmer Registry (explicitly noted as not a prerequisite; sample data numbering convention is compatible)

## Notes for synthesis

- The page references two sibling pages (`../README.md` and `README.md`) and several cross-product pages (Open Agri Stack deployment, Registry features) that should be ingested to build a complete picture of the install lifecycle.
- The ODK Central integration section notes there is "no screen for it yet" for activating the mapping — this is a known gap in the UI that synthesis should flag on any entity page covering registry operator tooling.
- The `consentSubjectIdTypes` and `REGISTRY_PARTNER_API_DCI_BULK_AGGREGATE_PARTNERS` settings are only configurable via raw YAML; they are invisible in the Rancher form UI — worth flagging as a usability gap.
- The claim that a demo namespace must never be promoted to production is a strong operational constraint worth surfacing prominently in any entity or playbook page covering the Crop Sown Registry.
