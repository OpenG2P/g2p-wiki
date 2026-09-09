---
title: G2P Bridge Deployment README
type: source
slug: source-gitbook-g2p-bridge-deployment-readme
sources:
  - gitbook/g2p-bridge/deployment/README.md
related: []
tags:
  - g2p-bridge
  - deployment
  - kubernetes
  - helm
  - rancher
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: cfe043bc5418fbe59835d85bb3c1e477d8141587ac5a8f14e0ef3ca5b36ac91c
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/deployment'
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/README.md` — the top-level deployment guide for the G2P Bridge component.

## Summary

The G2P Bridge is deployed on Kubernetes using a single Helm chart (`openg2p-bridge`) via the Rancher UI. The deployment is described as largely automated: once infrastructure and a commons environment (providing shared PostgreSQL and Istio gateway) are in place, the chart installs all subsystem components — APIs, Celery beat and workers, Redis, PostgreSQL database/role, and a Keycloak client — with no manual post-install configuration required. The chart optionally bundles an Example Bank simulator and a regression sanity suite. Post-install health checks cover a `/ping` endpoint, a Swagger UI at `/docs`, and an Example Bank fund-check API call. Next steps after a healthy install are loading Superset monitoring dashboards and running the Postman API walkthrough.

## Key claims

- The entire G2P Bridge subsystem installs from a **single Helm chart** (`openg2p-bridge`) via the Rancher UI.
- The chart is served from `https://openg2p.github.io/openg2p-helm`.
- The `commons` environment must exist first and provides shared **PostgreSQL** and the **Istio** gateway.
- The Bridge verifies and signs partner requests **in-process** — no external runtime key service is required.
- The database name and role are derived from the Helm installation name (`g2p-bridge` recommended).
- 3-digit version strings are frozen releases; versions with a `-develop` suffix are moving/rolling versions.
- A bundled **regression sanity suite** is enabled by default: L0 (smoke) and L1 (contract) checks run on every install/upgrade and create no data; L2 (end-to-end) is for test environments only because it creates data and moves treasury funds.
- For a digital-cash deployment, only the sponsor/treasury account and optional Example Bank / Keycloak client flags typically need to be set; hostnames are derived automatically from the install namespace.
- The bare API base path (e.g. `/api/g2p-bridge/`) returns 404 by design — no route exists there.
- Post-install health is verified via `/api/g2p-bridge/ping` and `/api/g2p-bridge/docs`.

## Terminology introduced

- **commons environment** — shared Kubernetes environment that provides PostgreSQL and Istio gateway to dependent services including the Bridge.
- **openg2p-bridge (Helm chart)** — the single chart that installs the full Bridge subsystem.
- **L0 / L1 / L2 (sanity suite levels)** — L0 = smoke (read-only), L1 = contract (read-only), L2 = end-to-end (creates data, moves treasury funds).
- **Example Bank** — a bundled bank simulator used for testing the digital-cash disbursement flow.
- **sponsor/treasury account** — the funding account seeded in the Example Bank (`SPONSOR0001`) that backs disbursements.

## Cross-references

- G2P Bridge Helm Chart detail page (`helm-charts.md`)
- Keycloak Client setup (`keycloak-client.md`)
- Example Bank and Treasury Account configuration (`deployment-of-example-bank.md`)
- Regression Sanity Suite (`development/testing/regression-sanity-suite.md`)
- API Walkthrough / Postman guide (`development/testing/api-walkthrough.md`)
- Superset Dashboards (`dashboards.md`)
- OpenG2P deployment model architecture (`deployment/openg2p-deployment-model.md`)
- Infrastructure setup and environment creation guides (`operations/deployment/`)

## Notes for synthesis

- The claim that no runtime key service is required (in-process signing) is architecturally significant and worth surfacing on the entity page for G2P Bridge — it distinguishes Bridge from components that delegate signing to an external service.
- The sanity-suite level distinction (L0/L1 safe everywhere, L2 test-only) is an operational constraint worth noting in any deployment or testing entity page.
- Hostname derivation from namespace is implicit; the exact pattern (`g2p-bridge.<namespace>.openg2p.org`) is shown in the post-install check but not formally documented on this page — the Helm chart parameters page is the canonical reference.
