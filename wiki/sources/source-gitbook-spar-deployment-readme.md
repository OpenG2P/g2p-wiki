---
title: SPAR Deployment README
type: source
slug: source-gitbook-spar-deployment-readme
sources:
  - gitbook/spar/deployment/README.md
related:
  - concept-openg2p-deployment
  - entity-openg2p-deployment
  - entity-spar
tags:
  - spar
  - deployment
  - kubernetes
  - helm
  - rancher
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 073198de00b7f8f0b3c4ba0789c53b237275f861d44501766a991fcb397ba5f3
source_urls:
  - 'https://docs.openg2p.org/latest/spar/deployment'
---
## Origin

GitBook page at `gitbook/spar/deployment/README.md`, part of the OpenG2P SPAR documentation section on deploying SPAR over Kubernetes using Helm charts.

## Summary

SPAR is deployed on Kubernetes via a single Helm chart (`spar`) installed through the Rancher UI. The chart provisions all SPAR components together — the Mapper Partner API, the Beneficiary Portal API, a PostgreSQL database and role, and a Keycloak client — with no manual post-install configuration required. SPAR depends on a shared `commons` environment that supplies PostgreSQL and an Istio gateway; notably, it performs partner signature verification in-process and therefore does not require a separate Keycloak or Keymanager service at install time. A three-step deployment sequence covers infrastructure setup, environment creation, and then SPAR installation from Rancher. Post-install verification is done by checking the Swagger UI endpoints for both APIs.

## Key claims

- SPAR is deployed as a **single Helm chart** (`spar`) via the Rancher UI; no separate manual database or Keycloak configuration is needed.
- The chart installs: Mapper Partner API, Beneficiary Portal API, PostgreSQL database/role, and Keycloak client.
- SPAR depends on a `commons` environment that provides shared **PostgreSQL** and **Istio gateway**.
- Partner signature verification is done **in-process**, so no external Keycloak or Keymanager is required for SPAR itself.
- Chart versions follow a convention: 3-digit versions are frozen releases; versions with a `-develop` suffix are moving/pre-release.
- The database name and role are derived from the installation name given at install time (recommended name: `spar`).
- The bare API base path (e.g. `/api/mapper/`) returns a 404 by design; `/docs` or specific endpoints must be used.
- Post-install health check uses two Swagger UI URLs: `https://spar.<namespace>.openg2p.org/api/mapper/docs` and `https://beneficiary.<namespace>.openg2p.org/api/bene-portal/docs`.
- The Rancher `wait` flag should be **disabled** during install.

## Terminology introduced

- **SPAR** — the Social Protection Account Registry subsystem, deployed as a unit via a single Helm chart.
- **commons environment** — the shared Kubernetes environment providing PostgreSQL and Istio gateway to dependent subsystems like SPAR.
- **Mapper Partner API** — one of the two SPAR API services, accessible at `/api/mapper/docs`.
- **Beneficiary Portal API** — the second SPAR API service, accessible at `/api/bene-portal/docs`.
- **Moving version / `-develop` tag** — Helm chart versioning convention for pre-release, actively updated chart versions.

## Cross-references

- OpenG2P deployment model (referenced as the broader deployment architecture context)
- Infrastructure setup and environment setup guides (operations/deployment section)
- SPAR Helm chart details page
- Keycloak client setup page for SPAR
- Domain names and certificates page
- Teardown/uninstall guide

## Notes for synthesis

- The claim that SPAR does not need Keycloak at install time (because signature verification is in-process) is architecturally significant and slightly unusual — worth cross-checking against the Keycloak client page referenced in the same section, which presumably describes when/why a Keycloak client is nonetheless included in the chart.
- The `commons` environment dependency is mentioned but not fully defined here; the deployment model page carries the authoritative definition.
