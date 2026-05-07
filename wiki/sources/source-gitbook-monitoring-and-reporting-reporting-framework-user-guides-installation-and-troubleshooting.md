---
title: 'Reporting Framework: Installation & Troubleshooting'
type: source
slug: >-
  source-gitbook-monitoring-and-reporting-reporting-framework-user-guides-installation-and-troubleshooting
sources:
  - >-
    gitbook/monitoring-and-reporting/reporting-framework/user-guides/installation-and-troubleshooting.md
related: []
tags:
  - reporting
  - kafka
  - opensearch
  - debezium
  - installation
  - troubleshooting
  - helm
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 2fbf705717a61a8ef5276cc7ed3e34b515a6865b86dead24b74ef3009d0a3977
source_urls:
  - >-
    https://docs.openg2p.org/latest/monitoring-and-reporting/reporting-framework/user-guides/installation-and-troubleshooting
---
## Origin

GitBook page at `gitbook/monitoring-and-reporting/reporting-framework/user-guides/installation-and-troubleshooting.md`, part of the OpenG2P Reporting Framework user guides.

## Summary

The reporting framework is installed as a component of module-level Helm chart installations (e.g., Social Registry, PBMS), requiring a GitHub repository URL, branch, and directory pointing to Debezium and OpenSearch connector scripts. Post-installation, operators verify connector health via Kafka UI. Connectors can be updated either by upgrading the Helm release (which re-runs reporting-init automatically) or by manually deleting and re-applying the reporting-init Kubernetes Job. A full cleanup procedure — which destroys all OpenSearch data and Kafka topics including consumer offsets, and removes Postgres replication slots and publications — is required before reinstalling connectors from scratch.

## Key claims

- The reporting framework is not a standalone installation; it is bundled into each module's Helm chart deployment.
- Installation requires specifying a GitHub repo URL, branch, and directory for Debezium and OpenSearch connector scripts.
- Keycloak client roles must be created and assigned: `admin` role for OpenSearch Dashboards and `Admin` role for Kafka UI.
- Post-installation connector health is verified by logging into Kafka UI and checking connector status.
- Updating connectors via the "upgrade base method" re-runs reporting-init automatically when the module Helm release is upgraded.
- Updating connectors without upgrading the reporting version requires manually deleting and reapplying the reporting-init Kubernetes Job.
- Connector updates only affect new/incoming data; existing OpenSearch data is not refreshed.
- Full cleanup requires: deleting connectors in Kafka UI, deleting Kafka topics and consumer offsets, deleting OpenSearch indices, and dropping Postgres replication slots and publications.
- Cleanup destroys all OpenSearch data permanently, including captured record history which cannot be recovered.
- After cleanup, connectors can be reinstalled by following the update guide.

## Terminology introduced

- **reporting-init** — a Kubernetes Job created during Helm installation that initialises Debezium and OpenSearch connectors for a module.
- **Debezium connectors** — CDC (change data capture) connectors that stream Postgres changes into Kafka topics.
- **OpenSearch connectors** — connectors that consume Kafka topics and index data into OpenSearch.
- **replication slot** — a Postgres mechanism used by Debezium to track WAL positions; must be explicitly dropped during cleanup.
- **publication** — a Postgres logical replication publication consumed by Debezium; must be explicitly dropped during cleanup.
- **consumer offsets** — Kafka internal tracking of consumer group read positions; must be cleared during cleanup to allow connectors to reprocess from the beginning.

## Cross-references

- OpenG2P Reporting Framework (parent module)
- Social Registry (example module whose connector scripts are referenced)
- PBMS (implied as another module using the same reporting framework pattern)
- Kafka UI (operator tool for connector and topic management)
- OpenSearch Dashboards (reporting visualisation interface)
- Keycloak (identity provider for role assignment)
- Rancher (Kubernetes management UI referenced for Helm upgrade workflow)
- Connector Creation Guide (linked sibling page for connector configuration)

## Notes for synthesis

- The cleanup section notes a TODO for documenting how to clear Kafka consumer offsets — this is an acknowledged documentation gap in the source.
- The source uses an example GitHub URL (`openg2p-reporting/tree/develop/scripts/social-registry`) which may become stale; entity pages should not hardcode it.
- The distinction between "upgrade base method" and "rerun initialize method" is operationally important but only described in prose — no schema or automation enforces which to use when.
