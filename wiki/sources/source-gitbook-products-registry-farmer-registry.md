---
title: Farmer Registry (GitBook)
type: source
slug: source-gitbook-products-registry-farmer-registry
sources:
  - gitbook/products/registry/farmer-registry.md
related:
  - entity-farmer-registry
  - entity-openg2p-deployment
  - entity-registry-platform
tags:
  - registry
  - farmer
  - domain-model
  - helm
  - deployment
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: d9bf3e0806bc30733b144865fa5b07891b4792092d67d1d6b1a67c1aa9638fa9
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/farmer-registry'
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry.md` — product documentation for the Farmer Registry, a specialisation of the OpenG2P Registry Platform.

## Summary

The Farmer Registry is the OpenG2P Registry Platform combined with a farmer-specific extension module, containing two registers: Farmer Register and Household Register. Its domain model comprises nine tables extending core platform base classes (`G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`) with farmer-domain columns covering farmers, households, household members, land parcels, crops, livestock, farm inputs, cooperative memberships, and poverty scores. The Helm chart is self-sufficient — it no longer wraps a base registry chart — and AWE has been moved out of the registry to a shared `commons-services` installation consumed via `global.aweBaseUrl`. Chart versions are derived from the publishing branch name, with a `<run>` suffix making each CI publish monotonically unique.

## Key claims

- Farmer Registry = OpenG2P Registry Platform + Farmer Extensions; the two registers are Farmer Register and Household Register.
- The Helm chart is self-sufficient as of `0.0.0-develop17`; the previous "registry base wrapper chart" era (up to chart `1.1.0` / platform `4.1.0`) has ended.
- AWE is no longer bundled per-registry; it is installed once per environment via `commons-services` and the registry registers its callback secret into the shared AWE database using `global.aweBaseUrl`.
- Multiple registries can co-exist in one namespace; Keycloak staff client, MinIO buckets (including `registrant-photos`), keymanager app-id, and AWE callback-secret id remain release-scoped.
- Helm chart version is derived from branch name: `develop` → `0.0.0-develop.<run>`, `N.N` → `N.N.0-develop.<run>`, `N.N.N` → `N.N.N` (frozen, no suffix). Tag pushes do not trigger a publish.
- Manual workflow dispatch with explicit `version` input overrides the branch-derived version for ad-hoc or non-standard builds.
- Every register model has a corresponding history table (e.g., `g2p_register_history_farmers`) for version snapshots.
- Land model extends `G2PGeoShape` (polygon geometry) in addition to `G2PGeo` (point location), enabling boundary capture for land parcels.
- Livestock records link to Land (not directly to Farmer) via `link_internal_record_id`.
- Legacy Fluentd/OpenSearch logging has been removed; cluster logging is now handled by OpenTelemetry + Grafana Loki.
- Domain model source code lives in `openg2p-registry-gen2-extensions` repository under `openg2p-registry-farmer-extension`.

## Terminology introduced

- **Farmer Registry** — the OpenG2P Registry Platform instantiated with farmer-domain extensions; not a standalone product.
- **Register** — a top-level table/model within a registry (e.g., Farmer Register, Household Register), extending `G2PRegister`.
- **Self-sufficient chart** — a Helm chart that owns all templates and values directly, without wrapping a base chart.
- **commons-services** — a shared environment-level Helm installation that hosts AWE (and potentially other shared services) for all registries in an environment.
- **`global.aweBaseUrl`** — Helm value through which a registry chart discovers the shared AWE instance.
- **`link_internal_record_id`** — the cross-register foreign key used to associate supporting records (Land, Crop, Livestock, etc.) with their parent register record.
- **`G2PRegister`** — abstract base class for all register models, providing `internal_record_id`, `functional_record_id`, `record_name`, `status`, and change management fields.
- **`G2PPerson`** — mixin providing person-level fields (name, DOB, gender, foundational ID, contact).
- **`G2PGeo`** — mixin for point-location fields (lat/lon, address components).
- **`G2PGeoShape`** — mixin for polygon/boundary geometry data.
- **`G2PRegisterHistory`** — abstract base for history/snapshot tables, one per register model.

## Cross-references

- OpenG2P Registry Platform (the base platform the Farmer Registry extends)
- AWE (Automated Workflow Engine) — shared via commons-services
- Keycloak — staff client created per registry release
- MinIO — object storage for registrant photos, bucket scoped per registry release
- Keymanager — app-id scoped per registry release
- OpenTelemetry + Grafana Loki — cluster-wide logging that replaced Fluentd/OpenSearch

## Notes for synthesis

- The domain model section is detailed enough to inform an entity page for Farmer Registry without reproducing all column tables — the lens should characterise the nine sub-models and their linkage pattern, pointing at the extensions repo for column details.
- The shift from wrapper-chart to self-sufficient chart is architecturally significant and worth capturing in entity rationale: it implies the registry platform no longer ships its own Helm chart; only extension registries do.
- The AWE decoupling (per-registry → shared commons-services) is a notable operational change that affects deployment procedures.
- Livestock links to Land (not Farmer) — this indirect relationship is non-obvious and worth noting in the data model section of any entity page.
- The versioning scheme table is precise and durable; the entity page should characterise it briefly rather than reproduce the table.
