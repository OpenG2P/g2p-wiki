---
title: Registry Platform and Helm Chart Version History
type: source
slug: source-gitbook-products-registry-registry-versions-readme
sources:
  - gitbook/products/registry/registry/versions/README.md
related:
  - entity-awe
  - entity-farmer-registry
  - entity-id-generator
  - entity-openg2p-deployment
  - entity-registry-platform
tags:
  - registry
  - versioning
  - helm
  - deployment
  - gen2
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 8aa4e34025bbe716b7372fa272540db9f63fe4685e4c2656dc6a2243b6bf8882
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/versions'
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/README.md`, documenting the version history of the OpenG2P Registry platform source repository (`registry-platform`) and the `openg2p-registry` Helm chart releases.

## Summary

This page tracks two parallel versioning streams for the OpenG2P Registry Gen 2: the `registry-platform` source repository (which defines the platform version) and the `openg2p-registry` Helm chart (which packages deployable manifestations on top of a tagged platform ref). The first stable platform release is `v1.0.0` (June 2026), replacing the deprecated `openg2p-registry-gen2` split-repo arrangement. On the Helm side, three chart versions have been released: `4.0.0` (first Gen 2 release, manifesting the Farmer Registry), `4.1.0` (infrastructure fixes — internal service DNS, MinIO, resource limits), and the in-progress `4.2.0-develop` which adds the Approval Workflow Engine (AWE) as a platform subchart. The platform version and Helm chart version are distinct tracks; Docker images are built from tagged platform refs.

## Key claims

- The `registry-platform` repository version is the canonical platform version; Helm charts and Docker images are built on top of tagged platform refs.
- `registry-platform v1.0.0` (19 Jun 2026) is the first tagged release and replaces the deprecated `openg2p-registry-gen2` split repositories.
- Helm chart `4.0.0` is the first Registry Gen 2 release; it manifests the Farmer Registry using farmer domain models supplied via a separate extensions repository.
- Helm chart `4.0.0` Docker image components: `farmer-registry-staff-portal-api:v1.0.2`, `farmer-registry-partner-api:v1.0.2`, `farmer-registry-celery:v1.0.2` (beat-producer + worker), `registry-staff-portal-ui:v1.0.2`.
- Helm chart `4.1.0` changes are infrastructure-only: intra-cluster calls switched to internal Kubernetes service DNS, MinIO endpoint corrected to the S3 API host and made operator-configurable, release-name length capped at 18 characters, resource requests/limits added for all components, Master Data DB names aligned with commons-services, Audit Manager connection added, and an uninstall script added.
- Helm chart `4.2.0-develop` (in progress) adds AWE (Approval Workflow Engine) as a platform subchart (`openg2p-awe 0.0.0-develop`), including a backend, admin UI, dedicated Keycloak clients (`awe-admin-portal`, `awe-admin-resolver`), and a dedicated `<release>_awe` database.
- Last-modified dates on `-develop` versions are updated as work continues; released versions carry the date of their tag.

## Terminology introduced

- **registry-platform** — the consolidated source repository whose tag defines the platform version; successor to the split `openg2p-registry-gen2` repos.
- **openg2p-registry** — the Helm chart name for the OpenG2P Registry Gen 2 deployment package.
- **Registry Gen 2** — the domain-agnostic registry platform introduced at Helm chart `4.0.0`, replacing the earlier generation.
- **AWE (Approval Workflow Engine)** — a subchart being integrated in `4.2.0-develop` that adds approval workflow capabilities with its own backend, admin UI, and Keycloak clients.
- **Manifestation** — a deployment of the registry platform configured for a specific domain (e.g., Farmer Registry); supplied via an extensions repository on top of the platform base.

## Cross-references

- Registry Platform source repository (`registry-platform` on GitHub/OpenG2P)
- OpenG2P Registry Gen 2 deployment repository (`openg2p-registry-gen2-deployment`)
- Helm Chart 4.x deployment details page (referenced as `deployment/helm-chart-4.x.md`)
- Approval Workflow Engine (AWE)
- Farmer Registry (the first domain manifestation of Registry Gen 2)
- Keycloak (for client configuration in AWE)
- MinIO (object storage, endpoint configuration changed in 4.1.0)
- Audit Manager (connection added in 4.1.0)
- ID Generator and Staff Portal API (service-to-service call routing changed in 4.1.0)

## Notes for synthesis

- The split between `registry-platform` version and Helm chart version is architecturally significant: platform logic evolves independently from deployment packaging. Entity pages for the registry should reflect this two-track versioning model.
- The extensions/manifestation pattern (domain models supplied separately from the platform base) is a key design decision worth capturing in an entity or concept page — it explains why `4.0.0` is labelled "domain-agnostic" yet ships a Farmer Registry.
- AWE integration in `4.2.0-develop` is still in progress; claims about it should carry `medium` or `low` confidence until a stable release is tagged.
- The deprecation of `openg2p-registry-gen2` split repos in favour of `registry-platform` is a migration event that may affect entity pages referencing the old repo structure.
