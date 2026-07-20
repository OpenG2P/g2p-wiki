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
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: ffc9c312173f1275241b49eb32a319d4e7c707b0947b632284b816a60de325aa
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/deployment'
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/README.md`, part of the G2P Bridge deployment documentation section.

## Summary

The G2P Bridge is deployed on Kubernetes via a single Helm chart (`openg2p-bridge`) managed through the Rancher UI. The chart is now published to the shared GitLab `openg2p/charts` Helm registry (not the old GitHub-Pages repo). A single chart install provisions the full subsystem — APIs, Celery beat and workers, Redis, PostgreSQL database and role, Keycloak client, and an optional bundled Example Bank — with no manual post-install configuration required. The chart ships with a layered regression sanity suite (L0 smoke, L1 contract, L2 end-to-end) that runs automatically on install/upgrade; L2 is disabled by default because it creates data and moves treasury funds. After install, two guided next steps are recommended: loading the Superset monitoring dashboards and running the API Walkthrough (Postman) to exercise the full disbursement flow.

## Key claims

- The entire G2P Bridge subsystem installs from a **single Helm chart** with no manual database, Keycloak, or post-install configuration required.
- The G2P Bridge Helm chart has **moved** from the GitHub-Pages repo (`openg2p.github.io/openg2p-helm/rancher`) to the **GitLab** `openg2p/charts` Helm registry at `https://gitlab.com/api/v4/projects/<CHARTS_PROJECT_ID>/packages/helm/stable`.
- The chart includes a **bundled regression sanity suite** with three levels: L0 (smoke, read-only), L1 (contract, read-only), L2 (end-to-end, creates data and moves funds). L0 and L1 are enabled by default; L2 is for test environments only.
- Hostnames are derived automatically from the install namespace (e.g., `g2p-bridge.<namespace>.openg2p.org`).
- The database name and role are derived from the installation name; `g2p-bridge` is the recommended name.
- The Bridge performs partner request verification and signing **in-process** — no runtime key service is required.
- The bare API base path (`/api/g2p-bridge/`) returns 404 by design; use `/ping`, `/docs`, or a specific endpoint.
- The commons environment provides shared services (PostgreSQL, Istio gateway) that the Bridge depends on.
- 3-digit version strings denote frozen releases; versions with a `-develop` tag are moving/rolling releases.

## Terminology introduced

- **L0 (smoke)** — read-only API checks that run on every install/upgrade by default.
- **L1 (contract)** — read-only contract-level API checks, also enabled by default.
- **L2 (end-to-end)** — full disbursement flow test that creates data and moves treasury funds; test-environment only.
- **Example Bank** — a bundled bank simulator with a treasury/sponsor account used for end-to-end testing.
- **Sponsor/treasury account** — the funding source account configured at install time for digital cash disbursements (default seed value `SPONSOR0001`).
- **Commons environment** — the shared Kubernetes environment providing PostgreSQL and the Istio gateway to downstream services.

## Cross-references

- OpenG2P Deployment Model (general Kubernetes deployment architecture)
- Rancher UI (cluster and application management interface)
- Keycloak (OIDC client provisioned by the chart)
- Superset (monitoring dashboards for operations, failures, reconciliation, SPAR, Example Bank)
- Postman API Walkthrough (guided end-to-end disbursement flow exercise)
- G2P Bridge Helm Chart details page (key parameters, command-line install option)
- Regression Sanity Suite documentation (level descriptions and report reading guide)
- GitLab `openg2p/charts` Helm registry (new chart publishing location)

## Notes for synthesis

- The Helm registry migration from GitHub-Pages to GitLab is a **breaking change for existing Rancher catalogue configurations** — entity and comparison pages covering G2P Bridge deployment should flag this explicitly.
- The `<CHARTS_PROJECT_ID>` placeholder in the GitLab URL is not resolved in this source; readers must follow the linked publishing-to-gitlab page to obtain the actual project ID.
- The sanity suite's automatic execution on upgrade (not just first install) means L2 must be explicitly disabled before upgrading production environments — worth capturing as an operator pitfall in the entity page.
