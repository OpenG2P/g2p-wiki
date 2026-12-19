---
title: Connector Deployment
type: source
slug: source-gitbook-platform-platform-services-connector-deployment
sources:
  - gitbook/platform/platform-services/connector/deployment.md
related: []
tags:
  - connector
  - deployment
  - scaling
  - platform-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 7c453d2430ace44791ab773b4bf91049ee82be248a13d8500548b921f69959cc
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/connector/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/connector/deployment.md`, part of the OpenG2P platform services connector documentation.

## Summary

The Connector ships as a single Docker image that runs in one of four distinct roles: API, Fetch worker, Push worker, or Job scheduler. In production, each role is deployed as a separate workload to allow independent horizontal scaling; small environments may colocate workers and scheduler at the cost of coupled restarts. The connector depends on a relational database, a message broker for its task queue, and network access to the registry Partner API. Health monitoring differs by role: the API role exposes standard liveness and readiness HTTP endpoints, while worker and scheduler roles are monitored via process health, logs, and queue depth.

## Key claims

- The connector image supports four roles: API, Fetch worker, Push worker, and Job scheduler.
- The API role serves both the Service API and the Admin UI endpoints.
- The Fetch worker reads from sources; the Push worker sends batches to the registry.
- The Job scheduler starts both workers at their configured intervals.
- Both worker roles scale horizontally and independently of each other.
- Small environments can run workers and scheduler in a single workload, but must restart them together.
- Signing is not yet finished in the Push worker's send-to-registry path (noted as incomplete in functional specifications).
- The connector requires: a relational database, a broker for the task queue, and network access to the registry Partner API.
- Only the API role exposes HTTP health-check endpoints (liveness and readiness); worker and scheduler roles have no HTTP traffic.

## Terminology introduced

- **Fetch worker** — connector role that reads data from external sources.
- **Push worker** — connector role that sends batches to the registry Partner API.
- **Job scheduler** — connector role that triggers both workers on their configured intervals.

## Cross-references

- Registry Partner API — the downstream target for the Push worker.
- Connector functional specifications — referenced for the incomplete signing/authentication detail.
- Admin UI — served by the API role alongside the Service API.

## Notes for synthesis

The source explicitly flags that signing/authentication in the Push worker is not finished, citing `functional-specifications.md#authentication-and-partner-trust`. Any entity page for the Connector should carry this as a known gap. The role-based deployment model (single image, runtime-selected role) is an architectural decision worth capturing in an entity page rationale section.
