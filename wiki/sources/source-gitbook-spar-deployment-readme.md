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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 3f9b5836701a989d6bd500c70119667a5cdbb8256b85c1f4327878f205185452
source_urls:
  - https://docs.openg2p.org/products/spar/deployment
---
## Origin

GitBook page at `gitbook/spar/deployment/README.md` — the top-level deployment guide for OpenG2P SPAR on Kubernetes via Helm.

## Summary

SPAR is deployed on Kubernetes using a single Helm chart (`spar`) via the Rancher UI, which provisions the Mapper Partner API, the Beneficiary Portal API, a PostgreSQL database/role, and a Keycloak client in one operation. The deployment assumes shared infrastructure ("commons" environment) supplying PostgreSQL and an Istio gateway; no separate runtime key service is needed because SPAR verifies partner signatures in-process. The guide covers three phases: infrastructure setup, environment creation, and chart installation. Post-install verification is done by hitting the Swagger UI paths for both APIs.

## Key claims

- A single Helm chart named `spar` installs the entire SPAR subsystem with no manual database, Keycloak, or post-install configuration.
- The database name and role are derived from the Helm release name (default: `spar`).
- SPAR depends on a "commons" environment for PostgreSQL and the Istio gateway.
- Partner signature verification is performed in-process; no runtime key service is required at deployment time.
- Chart versions follow a naming convention: 3-digit versions are frozen releases; versions with a `-develop` suffix are moving (pre-release).
- The bare API base path (e.g. `/api/mapper/`) returns 404 by design; `/docs` is the correct verification path.
- Rancher UI installation requires disabling the `wait` Helm flag during install.
- Post-install health is verified via Swagger UI at `https://spar.<namespace>.openg2p.org/api/mapper/docs` and `https://beneficiary.<namespace>.openg2p.org/api/bene-portal/docs`.

## Terminology introduced

- **SPAR** — the Social Protection Account Registry subsystem, comprising a Mapper Partner API and a Beneficiary Portal API.
- **commons environment** — the shared Kubernetes environment providing PostgreSQL and Istio gateway to SPAR and other modules.
- **Mapper Partner API** — one of the two SPAR API services, handling mapper/partner interactions.
- **Beneficiary Portal API** — the second SPAR API service, serving the beneficiary-facing portal.
- **Moving version / `-develop` tag** — pre-release chart versions that track ongoing development, distinguished from frozen 3-digit releases.

## Cross-references

- OpenG2P deployment model (referenced as the broader deployment architecture)
- Infrastructure setup guide (operations/deployment/infrastructure-setup)
- Environment setup guide (operations/deployment/environment-setup-multi-node)
- SPAR Helm Chart detail page (helm-charts.md)
- Keycloak Client configuration page (keycloak-client.md)
- Domain Names and Certificates page
- Teardown/Uninstall page (teardown.md)
- Rancher UI (cluster management tool used for chart installation)
- Keycloak (identity provider; client auto-created by the chart)

## Notes for synthesis

- The claim that "no manual database, Keycloak or post-install configuration is required" is a strong automation guarantee — entity pages for SPAR should reflect this as a design property, not just an operational convenience.
- The in-process signature verification (no runtime key service) is architecturally significant and distinguishes SPAR from modules that depend on an external key/trust service at runtime.
- The 404-by-design on the bare base path is a non-obvious behaviour worth surfacing in any entity or operator-facing page about SPAR's API surface.
