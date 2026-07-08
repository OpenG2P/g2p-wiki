---
title: G2P Bridge Deployment Guide
type: source
slug: source-gitbook-g2p-bridge-deployment-readme
sources:
  - gitbook/g2p-bridge/deployment/README.md
related:
  - concept-openg2p-deployment
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - g2p-bridge
  - deployment
  - kubernetes
  - helm
  - rancher
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c53622bc4e84a4c1a81ed7b408af2eaa7b7748923300fb84dee245af27f555f9
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/deployment'
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/README.md` — the top-level deployment guide for OpenG2P G2P Bridge on Kubernetes.

## Summary

G2P Bridge is deployed on Kubernetes using a single Helm chart (`openg2p-bridge`) via the Rancher UI, covering the API services, Celery beat and workers, Redis, PostgreSQL, the Keycloak client, and an optional bundled Example Bank. The chart is served from the OpenG2P Helm repository and installation requires no manual database, Keycloak, or post-install configuration. A bundled regression sanity suite runs automatically on install and upgrade, with L0 (smoke) and L1 (contract) checks enabled by default and L2 (end-to-end) reserved for test environments. Post-install verification uses a `/ping` endpoint and, if the Example Bank is deployed, a treasury account funds check. After the install, operators are guided to load Superset monitoring dashboards and run an API walkthrough via Postman.

## Key claims

- The entire G2P Bridge subsystem installs from a single Helm chart (`openg2p-bridge`) with no manual post-install steps required.
- The Bridge depends on shared services from the **commons** environment: PostgreSQL and the Istio gateway. It does not require Keycloak or Keymanager because it verifies and signs partner requests in-process.
- The database name and role are derived automatically from the Helm installation name (`g2p-bridge` recommended).
- All hostnames are derived automatically from the install namespace; only the sponsor/treasury account needs to be set for a pure digital cash deployment.
- The sanity test suite has three levels: L0 (smoke), L1 (contract) — read-only, enabled by default — and L2 (end-to-end), which creates test data and moves treasury funds, so it must only be enabled on test environments.
- Helm chart versions follow a convention: 3-digit versions are frozen releases; versions with a `-develop` tag are moving (unstable) versions.
- The bare API base path (`/api/g2p-bridge/`) returns 404 by design; valid verification paths are `/ping` and `/docs`.
- Post-install health is confirmed via `https://g2p-bridge.<namespace>.openg2p.org/api/g2p-bridge/ping` and the Partner API Swagger UI at `/docs`.
- The bundled Example Bank treasury account can be verified with a `POST /check_funds` call expecting `"has_sufficient_funds": true`.

## Terminology introduced

- **L0 (smoke)** — read-only sanity checks, lightest regression tier, enabled by default.
- **L1 (contract)** — read-only API contract checks, enabled by default.
- **L2 (end-to-end)** — creates test data and moves treasury funds; test environments only.
- **commons environment** — shared Kubernetes environment providing PostgreSQL and Istio gateway to G2P Bridge.
- **Example Bank** — bundled bank simulator deployed optionally alongside the Bridge for digital cash testing.
- **sponsor/treasury account** — the treasury account seeded at install time, referenced as `SPONSOR0001` in the verification example.

## Cross-references

- OpenG2P deployment model (architecture overview)
- Rancher UI (cluster management)
- Helm chart for G2P Bridge (`openg2p-bridge`) with key parameters
- Keycloak client configuration
- Example Bank and Treasury Account setup
- Domain names and certificates guide
- Teardown/Uninstall guide
- Regression Sanity Suite (test levels and report reading)
- API Walkthrough (Postman-based end-to-end exercise)
- Superset dashboards (Operations Overview, Failures, Reconciliation, SPAR, Example Bank)

## Notes for synthesis

- The explicit statement that the Bridge does not need Keycloak or Keymanager (verifies/signs in-process) is a notable architectural distinction from other OpenG2P modules and should be captured in any entity page for G2P Bridge.
- The L2 sanity level warning (creates data, moves funds) is a meaningful operational constraint that synthesis should surface prominently in any deployment or testing entity page.
- The hostname derivation convention (from namespace) and the 3-digit vs `-develop` versioning scheme are implementation details worth noting for operators but not load-bearing for entity semantics.
