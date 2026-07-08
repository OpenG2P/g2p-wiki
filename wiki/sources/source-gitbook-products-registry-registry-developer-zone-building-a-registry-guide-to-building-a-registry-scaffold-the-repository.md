---
title: 'Source: Scaffold the Repository (Registry Developer Zone)'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-scaffold-the-repository
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/scaffold-the-repository.md
related:
  - entity-id-generator
  - entity-openg2p-helm
  - entity-registry-platform
tags:
  - registry
  - developer-zone
  - scaffold
  - repository-structure
  - docker
  - helm
  - ci
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 050118ea0dd80fcc85f58319c6286c6c30eb321fb7fcf5674febef84f3e340ca
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/scaffold-the-repository
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/scaffold-the-repository.md` in the OpenG2P documentation repository.

## Summary

This page is a prescriptive developer guide describing how to scaffold a domain-specific registry repository. A domain registry is its own standalone repository with four concentric layers: the Python extension package (ORM models, schemas, services, templates, seed SQL), Docker image build scripts (one folder per image: staff-portal-api, partner-api, celery, staff-portal-ui, db-seed), a Helm wrapper chart (values only, no `templates/` directory — Kubernetes manifests come from the upstream `openg2p-registry-gen2-deployment` base chart), and path-scoped GitHub Actions CI workflows. The base platform repositories remain upstream dependencies; the domain repo owns how images are built and which platform Git pins they carry. The db-seed image is a special case whose build context spans the entire repository root and bundles SQL seed files, Jinja2 templates, and an upload entrypoint for MinIO.

## Key claims

- A domain registry must be its own repository; platform repositories stay as upstream dependencies.
- The repository has four concentric layers: extension package, Docker images, Helm wrapper, and CI workflows.
- The extension package lives at `{variant}-extension/src/openg2p_registry_{variant}_extension/` and contains `register_domain/`, `score_compute/`, `ingestion_pipeline/`, `templates/`, `meta_data/`, and `sample_data/` sub-trees.
- The `register_domain/` subtree follows a standard factory pattern (`G2PRegisterDomainFactory`) that implementers copy unchanged, customising only models, schemas, services, and optionally an id-generator.
- The `meta_data/` folder has exactly six standard sub-folders: `register-metadata/`, `lookup-data/`, `registry-configurations/`, `data-models/`, `registry-inbound-message-rules/`, `registry-outbound-messages-templates/`.
- Demo rows live in `sample_data/register-data/`, a sibling to `meta_data/`, not inside it.
- The Helm wrapper chart contains only `Chart.yaml`, `values.yaml`, and optional `questions.yaml` — no `templates/` directory; Kubernetes manifests are inherited from `openg2p-registry-gen2-deployment`.
- The db-seed Docker image uses the repository root as its build context, copies SQL from extension `src/` and flat `.j2` files from `templates/`, and runs `entrypoint.sh` which applies SQL, optionally inserts sample data, and optionally uploads templates to MinIO via `upload_templates.py`.
- Four CI workflows with strict path filters: `docker-build-backend.yml` (Python + backend docker dirs), `docker-build-db-seed.yml` (meta_data, sample_data, templates, db-seed docker dir), `docker-build-ui.yml` (UI docker dir), `helm-publish.yml` (helm dir). Backend workflows must not include `meta_data/**` or `sample_data/**`.
- The installed Python import name is always `openg2p_registry_extensions` regardless of the variant, while the source directory is `openg2p_registry_{variant}_extension`.
- The Helm chart dependency name is `openg2p-registry` and overrides must be nested under `openg2p-registry:` in the wrapper values.

## Terminology introduced

- **domain registry** — a variant-specific registry built on top of the OpenG2P Gen2 registry platform; implemented as its own repository with an extension package, Docker images, Helm wrapper, and CI.
- **variant** — the short identifier for a domain registry (e.g., `farmer`, `social`); used as a template variable throughout file and package naming.
- **mnemonic** — the suffix used in service file names within `services/` (`g2p_register_domain_service_{snake}.py`); implies one service file per register type.
- **db-seed image** — a Docker image that seeds a registry database with SQL metadata, optional sample data, and optional Jinja2 templates uploaded to MinIO.
- **meta_data** — the structured SQL seed folder tree inside the extension; contains six standard sub-folders defining all configuration entities.
- **wrapper chart** — the domain-specific Helm chart that overrides values from the upstream base chart; intentionally contains no Kubernetes manifest `templates/` directory.
- **G2PRegisterDomainFactory** — the standard factory class in `register_domain/factory/` that domain implementers copy unchanged.
- **backend service spec** (`develop.txt`) — a pip requirements-style file in each backend Docker folder that pins platform packages and stages the extension as a local dependency.

## Cross-references

- `openg2p-registry-gen2-deployment` — the upstream repository that provides the base Helm chart and all Kubernetes manifest templates; the domain Helm wrapper depends on it.
- OpenG2P registry Gen2 platform repositories — referenced as upstream dependencies that the domain repo pins via `develop.txt` files.
- MinIO — referenced as the object storage target for Jinja2 template uploads performed by `upload_templates.py` in the db-seed entrypoint.
- GitHub Actions (`openg2p-helm`) — the Helm publish workflow pushes wrapper chart tarballs to the `openg2p-helm` chart repository.

## Notes for synthesis

- The `{variant}` and `{domain}` placeholders are used interchangeably in the source; synthesis should treat them as the same concept.
- The installed Python package name (`openg2p_registry_extensions`, without the variant) is a potential ambiguity — it implies all variant extensions share an installed package name, which would cause conflicts if multiple extensions are co-installed. The source does not address this; worth flagging as a gap.
- The page is step-focused (checklist at the end) but does not specify which step number this is in the overall guide sequence; other pages in the same guide series should be correlated to establish the full build order.
- The `score_compute/` and `ingestion_pipeline/` subdirectories are listed as optional without explanation of when they are required; entity pages for the Gen2 core should clarify the conditions.
