---
title: Phase 3 — Go to Production (Registry)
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
  - country-pack
  - versioning
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 7b563bece48b7eae853fbc41a809362e465f2a106bdf3137a68226bc4399d016
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/go-to-production
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/go-to-production.md`, describing Phase 3 of the registry build sequence: installing a production registry from the same artefacts as the sandbox but with all demo switches disabled.

## Summary

A production registry installation uses the identical Helm chart and Docker images as the sandbox but is installed fresh into a clean namespace — a sandbox namespace must never be promoted to production because sanity fixtures (which are deliberately never deleted) cannot be separated from real registrant records. The key differences are: pinning a frozen three-part semantic version rather than a rolling `0.0.0-develop.N` build; loading only the real administrative hierarchy (no sample people) from the country pack; and explicitly disabling every demo data switch. Two seeding switches (`dbSeed.enabled` and `loadTemplates`) must remain on in production: without `dbSeed.enabled` the database has tables but no registers or code lists, and without `loadTemplates` every DCI search silently returns an empty `200`. Two enforcement gates (`partnerSignatureValidationEnabled` and `consentEnforcementEnabled`) must stay on; turning either off silently opens PII egress with no error signal.

## Key claims

- A production registry is the same artefacts as the sandbox, installed empty into a fresh namespace — never promoted from sandbox.
- Sanity fixtures (`SANITY-*` records) are deliberately never deleted, so promoting a sandbox namespace would leave them in production permanently.
- Production must pin a frozen three-part Helm/Docker version (`N.N.N`); rolling `0.0.0-develop.N` builds are not acceptable because they carry no release notes.
- `bump-rp-version.sh` pins both Dockerfiles and the chart together; the platform version shipped on is the first question any later investigation asks.
- The real country pack loads the administrative hierarchy with `samples: false`; the hierarchy must be loaded before the registry, otherwise existing records reference non-existent administrative units and maps stay empty.
- `dbSeed.enabled: true` is required in production — it seeds metadata SQL (registers, tabs, sections, code lists) and creates no registrant data.
- `loadTemplates: true` is required in production — missing DCI templates in MinIO cause every DCI search to return an empty `200` rather than an error, making the failure invisible.
- `loadSampleData`, `loadImages`, `loadGeoData`, `bulkSample.enabled`, and `sanity.runE2e` must all be `false` in production.
- `global.partnerSignatureValidationEnabled: false` means the `signature` field is accepted as any string — enforcement is bypassed silently.
- `global.consentEnforcementEnabled: false` means Consent Manager is never called and records are returned unclamped (all fields) to any caller — the only outward signal is a field in the DCI response header.
- Upgrading requires commons to be at a compatible version before the registry; a version mismatch causes `CreateContainerConfigError` at pod start.
- Before handover: rotate all default credentials, configure and rehearse backups (an untested restore is not a backup), record the version pair (registry version + platform version), plan the upgrade path, and assign ownership of country pack updates.

## Terminology introduced

- **Frozen version** — a three-part semantic version (`N.N.N`) pinned in both Dockerfiles and the Helm chart simultaneously, as opposed to a rolling `0.0.0-develop.N` develop build.
- **Country pack** — the administrative hierarchy and optional sample data loaded into the registry at install time via `geoSeed` configuration; the real country pack contains the production administrative hierarchy with no sample people.
- **Sanity fixtures** (`SANITY-*` records) — test records deliberately created by the sanity suite and deliberately never deleted; their presence is the signal that a namespace is not a clean production install.
- **`dbSeed.enabled`** — the helm switch that triggers metadata SQL seeding (registers, screens, code lists); distinct from sample data loading.
- **`loadTemplates`** — the switch that places DCI templates into MinIO; required for DCI search to return meaningful results.
- **Enforcement gates** — the two global flags (`partnerSignatureValidationEnabled`, `consentEnforcementEnabled`) that control partner signature validation and consent enforcement; both must be `true` in production.
- **Commons** — the shared platform services (Keycloak, Postgres, MinIO, partner management, consent manager, audit manager) that the registry connects to by URL.
- **`bump-rp-version.sh`** — the script that previews and pins the platform version across Dockerfiles and Helm chart together.

## Cross-references

- Registry Helm chart (`helm/openg2p-<domain>`)
- Consent Manager (referenced via `consentManagerUrl` and `consentEnforcementEnabled`)
- Partner Management API (referenced via `partnerManagementApiUrl` and `partnerSignatureValidationEnabled`)
- MinIO (stores DCI templates; required for DCI search)
- Keycloak (authentication; default credentials must be rotated)
- Superset (analytics/dashboards; service account credentials must be rotated)
- DCI (Digital Convergence Initiative) — search protocol and envelope format
- MDS (Master Data Service) — implied owner of administrative hierarchy / country pack updates
- OpenG2P Operations — Backups documentation and Helm & Docker versioning and CI guide

## Notes for synthesis

- The comparison table (Sandbox vs Production) is authoritative and worth preserving in any entity or playbook page covering registry deployment lifecycle.
- The silent-failure modes for `loadTemplates` (empty `200` from DCI search) and `consentEnforcementEnabled: false` (no error, only a header field) are high-value operational knowledge not obvious from code or config alone — they belong in the entity page and any operator runbook.
- The ordering constraint (commons upgrade before registry upgrade; hierarchy load before registry install) is a non-obvious operational invariant worth capturing in the entity or a flow page.
- The page references `../../design/partner-apis.md` for enforcement gate detail — that source should be ingested to complete the picture on partner signature validation behaviour.
