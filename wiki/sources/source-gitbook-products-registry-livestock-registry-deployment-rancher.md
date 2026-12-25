---
title: 'Livestock Registry: Deploying on Rancher'
type: source
slug: source-gitbook-products-registry-livestock-registry-deployment-rancher
sources:
  - gitbook/products/registry/livestock-registry/deployment/rancher.md
related: []
tags:
  - livestock-registry
  - deployment
  - rancher
  - kubernetes
  - helm
  - commons-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 4acdb79a7e06f1b011052f23b248ab4116f4b717d36bb162d8652b76e95f5323
source_urls:
  - https://docs.openg2p.org/products/registry/livestock-registry/deployment/rancher
---
## Origin

GitBook page at `gitbook/products/registry/livestock-registry/deployment/rancher.md`, part of the Livestock Registry deployment sub-section of the OpenG2P Products documentation.

## Summary

This page is the step-by-step operator guide for installing the Livestock Registry from the OpenG2P Rancher catalogue. It specifies which commons-services components must be running first (Master Data with the agriculture domain and LIVESTOCK_* lists, AWE, Partner Management, Consent Manager, and optionally Superset), the Rancher UI choices that matter, how to verify a successful install through Kubernetes Jobs rather than Helm's Deployed status alone, how sample data is seeded and what it contains, how staff access is provisioned automatically via IAM and Keycloak, the intake-and-AWE-approval flow for adding animals, and how to fully uninstall using a cleanup script rather than bare `helm uninstall`.

## Key claims

- **commons-base and commons-services are hard prerequisites**; the registry depends on commons-services for Master Data (geography and coded lists), AWE (approval routing), Partner Management (signature checks), Consent Manager (farmer-consented partner searches), and optionally Superset (dashboards).
- **The Rancher default install timeout (600 s) is insufficient**; the guide instructs operators to set it to 1200 s because seed and sanity Jobs run after Helm reports success.
- **"Deployed" in Rancher is not a sufficient success signal**; the install is complete only when every Job for the release shows 1/1 in Workloads → Jobs, because Helm does not wait for the seed, registration, and sanity Jobs.
- **Without the agriculture domain and LIVESTOCK_* lists in Master Data, the registry installs but is non-functional**: form dropdowns are empty and every event is rejected. A Master Data seeded from an older openg2p-data build may be missing most lists and must have its country pack reloaded.
- **Load Sample Data and Load sample events are off by default**; turning them on loads sample vets, animals, ownership links to Master Data's sample people, and a scripted set of births, vaccinations, treatments, a sale, and a death.
- **Sample animal IDs are deterministic** (`9` + seven-digit person number + sequence), so a reinstall produces the same IDs and allows cross-registry consistency with the Farmer Registry and Crop Sown Registry.
- **db-seed selects the sample country pack by matching Master Data's known woreda areas**; there is no fallback — if the match fails the release fails and the operator must turn Load Sample Data off.
- **Registry Connector does not yet sign records** in the way the partner API checks (`Verify Partner Signature`), so pushed records are refused with the default settings; this is a documented known gap.
- **Never promote a demo namespace to production**; sample animals and events are stored as real records and cannot be cleanly separated after the fact.
- **`helm uninstall` alone is insufficient for clean removal**; the provided `uninstall-registry.sh` script additionally removes Superset dashboards, the registry database and role in commons-postgresql, IAM rows, PVCs, PVs, and labelled Secrets/ConfigMaps.
- **Animal intake goes through an AWE two-stage approval flow** (not direct creation from the Animals list): stage 1 approved by `alex.carter`, stage 2 by `nina.patel` (sample users, demo only); on the second approval AWE calls back the staff API and Celery creates the animal with a temporary `TEMP-…` ID, then the ID generator assigns the Animal ID.
- **Registry Connector queues in Redis database 1** (database 0 is used by the registry's own Celery tasks), ensuring connectors of different registries on the same namespace never share a queue.
- **IAM and Keycloak provisioning is fully automated** by the `iam-register` Job; there is no manual IAM step during install.

## Terminology introduced

- **commons-base / commons-services** — shared platform Helm charts that must be installed before any registry; commons-services provisions Master Data, AWE, Partner Management, Consent Manager, and Superset.
- **LIVESTOCK_* lists** — coded reference lists (e.g. species, disease types, event types) loaded by Master Data from the country pack; required by all Livestock Registry forms.
- **db-seed Job** — Kubernetes Job that runs the registry's database seed (schema, configuration, optionally sample vets and animals).
- **activity-samples Job** — Kubernetes Job that loads sample livestock events; fails the release if sample animals are missing.
- **sanity Job** — Kubernetes Job that verifies the partner API is reachable after install.
- **iam-register Job** — Kubernetes Job that registers the registry application, its roles, and permissions with OpenG2P IAM.
- **TEMP-… ID** — provisional animal identifier assigned at record creation, before the ID Generator issues the permanent Animal ID.
- **CAHW** — Community Animal Health Worker; one of the veterinarian cadres represented in sample data.
- **Registry Connector** — the platform's ingestion gateway (ODK Central, webhooks, event buses) installed as part of the registry chart; queues work in Redis db 1.

## Cross-references

- Livestock Registry (product overview and README)
- Livestock Registry Deployment README (install order, Job descriptions)
- Commons Helm Chart (commons-base and commons-services)
- Master Data (country pack, LIVESTOCK_* lists, sample people, geography)
- AWE (Approval Workflow Engine — approval stages and policies)
- Partner Management (partner scope policies, signature verification)
- Consent Manager (farmer-consented partner searches)
- Superset (dashboard import, commons-services)
- OpenG2P IAM (application and role registration)
- Keycloak (client and role mapping in the `staff` realm)
- ID Generator (Animal ID and Vet ID issuance)
- openg2p-data GitHub repository (country pack sample files)
- Farmer Registry (shares sample person records and animal ownership data)
- Crop Sown Registry (shares sample person numbering scheme)
- ODK Central (optional connector for field event collection)
- Livestock Registry Customisation page (IDs, DCI search fields, approval policies)
- Open Agri Stack Deployment README (Rancher timeout and successful-install context)

## Notes for synthesis

- The **Registry Connector signing gap** is explicitly flagged in the source as a known limitation: records pushed by the connector are rejected by the partner API's signature check. This is relevant to any entity page covering the Registry Connector or the partner API.
- The **deterministic sample ID scheme** (`9` prefix + person number) ties the Livestock Registry sample data to the Farmer Registry and Crop Sown Registry sample data; entity pages for those registries should cross-reference this shared numbering convention.
- The uninstall script's scope (Superset, PostgreSQL, IAM, PVCs) implies that the registry's footprint spans commons-services state — this is a cross-entity coupling worth surfacing in comparison or concept pages about registry lifecycle management.
- The source is silent on upgrade procedures; a research-queue entry may be warranted for how the seed and registration Jobs behave on `helm upgrade`.

## Links in the source

- [openg2p-data](https://github.com/OpenG2P/openg2p-data)
