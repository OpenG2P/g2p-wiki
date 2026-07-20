---
title: Farmer Registry — Data Seeding
type: source
slug: source-gitbook-products-registry-farmer-registry-deployment-data-seeding
sources:
  - gitbook/products/registry/farmer-registry/deployment/data-seeding.md
related: []
tags:
  - farmer-registry
  - deployment
  - data-seeding
  - db-seed
  - demo-data
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: c8b241311c0eda289dba0ef279bd50415f94a49a89f734f37255ddbfb94aa2ac
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/farmer-registry/deployment/data-seeding
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/deployment/data-seeding.md`, part of the Farmer Registry deployment documentation.

## Summary

The Farmer Registry ships a dedicated `db-seed` Docker image that seeds a working registry at install or upgrade time. Seed data is split across three sources: shared demography (persons, households, geo, images) fetched from the `openg2p/openg2p-data` repo at image build time; farmer-domain JSON files committed in this repo; and SQL/Jinja2 templates from the `farmer-extension` package. The demography half is registry-agnostic and shared with other registries (e.g. the National Social Registry), with the two halves joined on `internal_record_id`. The db-seed image is run as a Helm post-install/post-upgrade hook Job, and each of its six seeding steps (meta-data SQL, geo, sample data, images, templates, AWE seed) is individually toggled via `values.yaml` flags. For production, only the meta-data SQL step should remain enabled; sample-data and geo steps are for demos and testing only.

## Key claims

- The db-seed image is published as `openg2p/openg2p-farmer-registry-db-seed` by the central CI pipeline.
- Shared demography (`individuals.csv`, `households.csv`, ~500 images, `geo.csv`) comes from the `openg2p/openg2p-data` repo, branch `2.0`, fetched at image build time and pinned to a commit SHA via the `OPENG2P_DATA_BRANCH` build-arg and a recorded image label (`org.openg2p.pin.openg2p-data-branch`).
- Farmer-domain overlay data (farmers, household members, lands, crops, livestock, farm inputs, membership details, scores) lives in `docker/db-seed/seed-data/*.json` within the farmer-registry repo.
- The demography CSV and farmer JSON are joined on `internal_record_id` to form rows in `g2p_register_farmers`; sub-tables (lands, crops, livestock …) are linked by `link_internal_record_id`.
- Seeding runs in a fixed order: meta-data SQL → geo → sample data → images → templates → AWE seed.
- Geo data is loaded into a separate **master-data** database (a generic commons service), not the registry DB.
- AWE seed step loads policies, stages, and a per-release `callback_secret` row into the AWE DB.
- Each seeding step is controlled by a boolean flag under `dbSeed` in `values.yaml`; all default to `true`.
- For production, `loadSampleData`, `loadImages`, and `loadGeoData` must be set to `false`; meta-data SQL is always required.
- The seeding is declared idempotent enough to re-run on upgrade, but is explicitly **not** a migration tool.
- Person `i0001` is the same individual across the Farmer Registry and the National Social Registry, enabling cross-registry demo scenarios.

## Terminology introduced

- **db-seed image** — a purpose-built Docker image that seeds a Farmer Registry at install/upgrade time.
- **openg2p-data** — an external shared repo (`openg2p/openg2p-data`, branch `2.0`) holding registry-agnostic demography: individuals, households, images, and geo data.
- **domain overlay** — the farmer-specific JSON files that augment (not replace) the shared demography rows.
- **internal_record_id** — the join key linking demography CSV rows to farmer-domain JSON rows.
- **link_internal_record_id** — the FK used in sub-tables (lands, crops, livestock …) to reference their parent farmer row.
- **master-data DB** — a separate commons database that receives geo data during seeding; distinct from the registry DB.
- **AWE seed** — a seeding step that populates the AWE (Automatic Workflow Engine) DB with policies, stages, and a `callback_secret`.
- **hook-weight: 10** — the Helm hook weight assigned to the db-seed Job, ensuring it runs before sanity Jobs.

## Cross-references

- Farmer Registry (the registry this seed prepares)
- National Social Registry (shares the same `openg2p-data` demography, person `i0001` is common)
- `openg2p/openg2p-data` repo (external source of shared demography)
- farmer-extension (provides meta-data SQL, AWE meta-data SQL, and Jinja2 document templates)
- Helm chart / values.yaml (controls which seeding steps run)
- MinIO (object storage for profile photos and document templates)
- AWE (Automatic Workflow Engine) whose DB receives policies, stages, and callback_secret from the seed
- Master-data service (generic commons service whose DB receives geo hierarchy)

## Notes for synthesis

- The pin mechanism (`OPENG2P_DATA_BRANCH` build-arg → image label) is a notable CI/CD pattern worth surfacing in an entity page for the farmer-registry or a broader deployment-patterns concept page.
- The source explicitly states this is not a migration tool, which is a meaningful operational constraint that should appear in any entity page covering Farmer Registry deployment.
- The six-step ordered execution in `entrypoint.sh` encodes dependency ordering (geo before sample data, sample data before images) that is not obvious from values flags alone — worth capturing in an entity or flow page.
- The shared-demography approach between Farmer Registry and National Social Registry implies a cross-registry demo/testing contract that may warrant a concept or comparison page.
