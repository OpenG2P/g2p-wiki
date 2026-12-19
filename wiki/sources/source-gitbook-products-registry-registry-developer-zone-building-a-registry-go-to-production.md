---
title: Go to Production — Registry Phase 3
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-go-to-production
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/go-to-production.md
related: []
tags:
  - registry
  - deployment
  - production
  - helm
  - go-to-production
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6b66a4c4fb45f685bb66e3ce5ee88d28995972e060c1bb9b57143493fa96d992
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/go-to-production
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/go-to-production.md` — Phase 3 of the "Building a Registry" developer guide.

## Summary

Phase 3 describes the steps to install an OpenG2P registry for production. The core principle is that production uses identical artifacts to a sandbox but installed fresh and empty: no demo records, no sample staff, no bulk-generated data. The guide walks through seven steps: pinning a frozen semantic version, loading the real country pack without sample people, disabling all demo data switches, keeping two enforcement gates on, pointing every shared-service URL at production instances, running the Helm install, and completing a pre-handover checklist covering credential rotation, approval policies, back-up rehearsal, and country-pack ownership.

## Key claims

- A production registry is the same Helm chart and Docker images as the sandbox, installed with every demo switch off and a real country pack.
- Sandbox namespaces must never be promoted to production — demo records cannot be cleanly separated from real registrants afterwards.
- Production must use a frozen three-part semantic version (`N.N.N`); `0.0.0-develop.N` moving builds are not acceptable.
- `geoSeed.samples: false` removes demo people; `geoSeed.codelists: true` must stay on because codelist data is configuration (dropdowns read it), not demo data.
- The administrative hierarchy and codelists must be loaded **before** the registry chart; records reference those units and codes, so loading them after leaves existing records pointing at nothing.
- `dbSeed.enabled: true` must remain on in production — it seeds metadata SQL that creates registers and screens, produces no registrant data, and also uploads DCI templates to the object store. There is no separate switch for the DCI template upload.
- If DCI templates are absent (from `dbSeed.enabled: false`), every record fails to render and a DCI search returns an empty `200` rather than an error.
- Two enforcement gates default to on and must stay on: `global.partnerSignatureValidationEnabled` (when off, any string passes as a signature) and `global.consentEnforcementEnabled` (when off, the Consent Manager is never called and records return unclamped to any caller).
- The only outward signal when either enforcement gate is off is a field in the DCI response header.
- Anyone who can reach the partner API can read the registry's data scope list (field names, never records) without a signature — this is documented as intended behavior.
- Commons release version must be compatible with the platform pin; a mismatch causes `CreateContainerConfigError` at pod start if a required secret key does not yet exist.
- Production verification must confirm record search returns nothing — emptiness is the expected result, not a failure.

## Terminology introduced

- **Country pack** — a bundle of a real administrative hierarchy, codelists, and optionally domain datasets; distinct from the sample pack used in sandboxes.
- **Platform version** — the OpenG2P platform release the registry chart is built against; recorded alongside the registry version for later investigation.
- **Frozen version** — a pinned three-part semantic version (`N.N.N`) used for production, as opposed to moving `0.0.0-develop.N` sandbox builds.
- **dbSeed** — Helm values block controlling metadata SQL seeding and sample-data loading; `enabled: true` seeds registers/screens and uploads DCI templates; `loadSampleData: false` suppresses demo records.
- **geoSeed** — Helm values block controlling geographic hierarchy and codelist loading; `samples: false` suppresses demo people while keeping codelists.
- **Enforcement gates** — the two settings `partnerSignatureValidationEnabled` and `consentEnforcementEnabled` that control PII egress; turning either off silently opens real data access.
- **DCI templates** — templates uploaded to the object store by `dbSeed`; required for record rendering and DCI search to function correctly.
- **bulkSample** — analytics setting that generates invented records; must be disabled in production.
- **Reporting views** — database views required by dashboards; must remain enabled in both sandbox and production.
- **AWE** — Approval Workflow Engine; approval policies for the registry must be configured in AWE post-install.
- **MDS** — Master Data Service; owns the country pack and administrative hierarchy updates.

## Cross-references

- Registry (OpenG2P Registry, the product being installed)
- Consent Manager (enforced via `consentEnforcementEnabled` gate)
- Partner Management (reads scope list without signature; enforced via `partnerSignatureValidationEnabled` gate)
- OpenG2P Commons / commons-base (shared services pointed at by production URL config)
- DCI (Digital Credential Interface; search and record rendering depend on DCI templates)
- Keycloak (staff authentication; demo users come only with sample data)
- Superset (analytics service; service account credential must be rotated)
- AWE (Approval Workflow Engine; approval policies must be set up post-install)
- Master Data Service (MDS; owns country pack and administrative hierarchy)
- Helm (chart tooling used for install and versioning)

## Notes for synthesis

- The dual purpose of `dbSeed.enabled` (metadata seeding AND DCI template upload with no separate switch) is a non-obvious operational gotcha that entity or playbook pages should surface explicitly.
- The enforcement gate behaviour when off (signature field accepted but not inspected; Consent Manager bypassed; records returned unclamped) is security-critical and should be carried by any entity page covering the Partner API or Consent Manager.
- The load-ordering dependency (geo/codelists before registry) is a known failure mode; deployment playbook pages should call it out as a sequencing constraint.
- The scope list being readable without a signature is explicitly documented as intentional, not a gap — synthesis should not flag it as a missing security control.
- This page is paired with a "sandbox" phase (Phase 1 or 2 presumably); a comparison table is embedded in the source and could seed a comparison or playbook page covering the full lifecycle.
