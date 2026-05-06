---
title: National Social Registry
type: source
slug: source-gitbook-products-registry-national-social-registry
sources:
  - gitbook/products/registry/national-social-registry.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
tags:
  - nsr
  - registry
  - social-protection
  - helm
  - docker
  - domain-model
  - poverty-targeting
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 82ae5fcd6f21677fd18eca9502493f07540d353b24fdee3d05f5f533101f6a6e
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/national-social-registry'
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry.md`, describing the National Social Registry product as a domain-specific manifestation of the OpenG2P Registry Platform.

## Summary

The National Social Registry (NSR) is a centrally-maintained socio-economic repository for poor and vulnerable individuals and households, implemented as the OpenG2P Registry Platform plus a set of NSR-specific domain extensions. It consolidates per-programme beneficiary databases into a single extensible record that answers who is poor or vulnerable, where they live, and what programmes they participate in. The NSR defines two primary registers — Individual and Household — plus eight supporting tables covering disability, programme participation, poverty scoring, assets, shocks, consent, grievances, and verification history. All NSR source (Python extension, Docker build definitions, Helm wrapper chart, CI workflows) lives in the single repository `github.com/OpenG2P/national-social-registry`. Deployment is via a thin Helm wrapper chart (`openg2p-nsr`) that depends on the base `openg2p-registry` chart and overrides only Docker image repositories, ID generator configuration, and Rancher branding — all templates, infra, and defaults are inherited from the base.

## Key claims

- NSR is defined as "OpenG2P Registry Platform + NSR Extensions" — the wrapper pattern means new social-programme variants cost roughly 30 lines of YAML rather than a forked chart.
- Two top-level registers drive registration, change-requests, and search: **Individual** (`g2p_register_individuals`) and **Household** (`g2p_register_households`).
- An Individual may belong to a Household; the link is carried by `link_internal_record_id` on the Individual record.
- Eight supporting tables attach multi-valued or time-series data to a parent register: Individual Disability, Program Participation, Poverty Score, Asset, Shock, Consent, Grievance, Verification History.
- Individual Disability uses the Washington Group Short Set domains (VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION), storing one row per affected domain so different severities can coexist.
- Program Participation applies to both Individual and Household registers (`linked_register_mnemonic` selects which).
- `foundational_id` on Individual is UNIQUE + INDEXED; `grievance_case_id` on Grievance is UNIQUE.
- Auto-generated identifier prefixes: `IND-` for Individual, `HH-` for Household; all other supporting-table IDs are externally supplied.
- Five Docker images are produced: `openg2p-nsr-staff-portal-api`, `openg2p-nsr-partner-api`, `openg2p-nsr-celery`, `openg2p-nsr-staff-portal-ui`, `openg2p-nsr-db-seed`.
- The `db-seed` image packages register definitions, UI configuration, and optional sample data as ordered SQL files and runs as a Kubernetes Job at install time.
- Helm wrapper chart version is `0.0.0-develop`; base chart dependency is pinned to `4.0.0-develop`. Both drop the `-develop` suffix on release in lockstep (branch-name-equals-version convention).
- The wrapper chart's three overrides are: Docker image repositories (five NSR images), ID Generator `idTypes` (adds `individual` with length 12), and Rancher catalog metadata (`display-name`, `questions.yaml`).
- Sample data seeding (5 demo households, 15 demo individuals, demo rows for every supporting table) is toggled via `openg2p-registry.dbSeed.loadSampleData=true`.
- CI uses path-scoped workflows: each image rebuilds only when its own inputs change.

## Terminology introduced

- **National Social Registry (NSR)** — a domain-specific social-protection registry built on the OpenG2P Registry Platform.
- **Individual Register** — the primary person-level register in NSR (`g2p_register_individuals`).
- **Household Register** — the group-level register covering composition and living conditions (`g2p_register_households`).
- **Washington Group Short Set** — the six functional-disability domains used to classify individual disabilities in the `IndividualDisability` table.
- **PMT / Proxy Means Test score** — a computed poverty-scoring value stored in `g2p_register_poverty_scores` with fields `pmt_score`, `pmt_score_type`, `pmt_variables`, `pmt_model_version`.
- **wrapper chart pattern** — a Helm pattern where a thin chart depends on a base chart and overrides only variant-specific values, leaving all templates and infra to the base.
- **branch-name-equals-version convention** — NSR versioning rule where the branch name (`develop`) maps directly to the pre-release tag suffix (`-develop`) on chart and image artefacts.
- **db-seed image** — a Postgres-client Docker image that applies meta-data SQL (and optionally sample data) to the target database as a Kubernetes Job at install time.
- **foundational_id** — the national identity number or alias stored (masked) on the Individual register; UNIQUE + INDEXED.
- **link_internal_record_id** — the platform field used to link an Individual to its parent Household (and supporting tables to their parent register).

## Cross-references

- OpenG2P Registry Platform — the base platform NSR extends; all platform features (change-management, ingestion/outgestion pipelines, consent-aware data sharing, RBAC, deduplication, dynamic UI rendering, metadata-driven extensibility, cloud-native deployment) are inherited.
- Farmer Registry — sibling manifestation of the same Registry Platform, tuned for agricultural-extension use-cases.
- Registry concepts (register, table, section, tab, change request) — the conceptual vocabulary NSR uses.
- Registry Platform data model (`registry/design/data-model.md`) — defines the inherited base classes (`G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape` and their `*History` twins) that NSR extends.
- Meta Data Seeding design (`registry/design/meta-data-seeding.md`) — the platform-level framework the NSR db-seed image implements.
- Helm chart v4.x deployment guide (`registry/deployment/helm-chart-4.x.md`) — documents teardown procedure (PVC cleanup, secret persistence, password-mismatch recovery) that NSR inherits.
- openg2p-registry-gen2-deployment — the repository hosting the base registry Helm chart (`4.0.0-develop`) that the NSR wrapper depends on.
- Keycloak, Postgres, RabbitMQ — infrastructure components inherited from the base chart; not overridden by the NSR wrapper.
- Rancher — the target catalog platform for the `openg2p-nsr` chart, surfaced via the `catalog.cattle.io/display-name` annotation and a `questions.yaml` form.

## Notes for synthesis

- The domain model section of the source explicitly lists only NSR-specific field additions; inherited platform fields are excluded. Entity pages for NSR must cross-reference the platform data model to present a complete picture.
- The source references `registry/features/` and `registry/concepts.md` extensively but does not reproduce their content — those pages carry the authoritative definitions for platform capabilities that NSR inherits.
- No performance or scalability figures are given for the NSR-specific tables; claims about index choices are described as "documented inline in the model files" rather than reproduced here.
- The Farmer Registry is mentioned as a "sibling manifestation" but no direct comparison of the two domain models is made in this source — a comparison page would need to consult the Farmer Registry source separately.
- The source states the `openg2p-nsr-staff-portal-ui` image "clones `openg2p-registry-gen2-staff-portal-ui` at build time" — this implies the UI is not an independent codebase but a build-time fork; synthesis should verify whether this is a git-submodule, a Dockerfile `COPY`, or something else.
