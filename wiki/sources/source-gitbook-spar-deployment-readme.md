---
title: SPAR Deployment README
type: source
slug: source-gitbook-spar-deployment-readme
sources:
  - gitbook/spar/deployment/README.md
related: []
tags:
  - spar
  - deployment
  - kubernetes
  - helm
  - rancher
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: d307b2194a29b5db23db7dfcd25920daddc8c4dc5459e51686147ad83395f0a6
source_urls:
  - 'https://docs.openg2p.org/latest/spar/deployment'
---
## Origin

GitBook page at `gitbook/spar/deployment/README.md` — the top-level deployment guide for OpenG2P SPAR on Kubernetes using Helm.

## Summary

SPAR is deployed on Kubernetes and the entire subsystem — Mapper Partner API, Beneficiary Portal API, PostgreSQL database/role, and Keycloak client — installs from a single Helm chart (`spar`) via the Rancher UI. Deployment is described as largely automated with no manual database, Keycloak, or post-install configuration required after the cluster and environment are in place. The chart is sourced from the shared GitLab Helm registry (not the legacy GitHub Pages repo). Installation follows a three-step sequence: infrastructure setup, environment creation, then SPAR installation via Rancher. Post-install verification is done by checking Swagger UI endpoints for the Mapper Partner API and the Beneficiary Portal API.

## Key claims

- SPAR deploys as a single Helm chart (`spar`) that provisions all components: Mapper Partner API, Beneficiary Portal API, PostgreSQL database/role, and Keycloak client.
- No manual database, Keycloak, or post-install configuration is required — automation handles it entirely.
- SPAR verifies partner signatures in-process and therefore requires no runtime key service.
- The authoritative Helm chart source is the shared GitLab Helm registry (`https://gitlab.com/api/v4/projects/<CHARTS_PROJECT_ID>/packages/helm/stable`), not the old `openg2p.github.io/openg2p-helm` GitHub Pages repository.
- Three-digit chart versions denote frozen releases; versions with a `-develop` suffix are moving (pre-release) versions.
- The `wait` flag on Helm install should be disabled during installation via Rancher UI.
- The commons environment provides the shared services SPAR depends on: PostgreSQL and the Istio gateway.
- The bare API base path (e.g. `/api/mapper/`) returns a 404 by design; only `/docs` or specific endpoints are reachable.
- Default post-install check URLs follow the pattern `https://spar.<namespace>.openg2p.org/api/mapper/docs` and `https://beneficiary.<namespace>.openg2p.org/api/bene-portal/docs`.

## Terminology introduced

- **SPAR** — the subsystem comprising the Mapper Partner API and Beneficiary Portal API, deployed as a unit.
- **commons environment** — the shared Kubernetes environment providing PostgreSQL and the Istio gateway that SPAR depends on.
- **Moving versions** — chart versions tagged with `-develop`, representing pre-release builds.
- **Frozen releases** — chart versions with three-digit version numbers, denoting stable releases.

## Cross-references

- OpenG2P deployment model (referenced as the broader deployment architecture)
- Helm chart detail page (`helm-charts.md`)
- Keycloak client setup (`keycloak-client.md`)
- Domain names and certificates page
- Teardown / uninstall guide (`teardown.md`)
- Infrastructure setup docs
- Helm & Docker Versioning and CI docs

## Notes for synthesis

- The source explicitly calls out the migration from GitHub Pages Helm repo to GitLab Helm registry — entity pages for SPAR deployment should flag this to avoid operators pointing at the wrong registry.
- The database and role names are derived from the Helm release name (recommended: `spar`) — this naming convention is operationally significant and worth capturing in the SPAR entity page.
