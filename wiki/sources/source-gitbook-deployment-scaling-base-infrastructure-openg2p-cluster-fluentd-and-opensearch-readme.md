---
title: 'Fluentd & OpenSearch: Logging Infrastructure README'
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-fluentd-and-opensearch-readme
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/fluentd-and-opensearch/README.md
related:
  - concept-monitoring-reporting
tags:
  - deployment
  - logging
  - fluentd
  - opensearch
  - base-infrastructure
  - kubernetes
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 35fe0ab2c5f26f9dc7293af89a3a2a5b7614b51dcd8def7f12ed5419b91a24e5
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/openg2p-cluster/fluentd-and-opensearch
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/fluentd-and-opensearch/README.md`, part of the OpenG2P deployment documentation for logging infrastructure.

## Summary

This source describes the deployment of Fluentd and OpenSearch as the logging infrastructure for OpenG2P Kubernetes clusters. Fluentd is used to parse application logs and is installed once per cluster via Rancher UI. OpenSearch serves as the log storage and search backend, and can be installed as part of OpenG2P modules such as Social Registry or PBMS. The page also provides a sample ISM (Index State Management) policy to automatically delete logs older than three days.

## Key claims

- Fluentd and OpenSearch together form the logging infrastructure that cuts across all modules on Kubernetes, making them part of the base infrastructure.
- Only one Fluentd installation is required per Kubernetes cluster.
- Fluentd is installed via Rancher UI under Apps (or Apps & Marketplace) → Charts, by searching for "Logging" and choosing Project as `System`.
- OpenSearch can be installed directly as part of OpenG2P modules (e.g., Social Registry deployment, PBMS deployment).
- Logs from all Docker containers are parsed by Fluentd and channelised into OpenSearch for searching and viewing.
- An ISM policy can be configured in OpenSearch to automatically delete logstash indices older than a configurable duration (example uses 3 days); the policy targets index patterns matching `logstash-*` with priority 100.

## Terminology introduced

- **ISM (Index State Management)** — an OpenSearch plugin/feature used to automate index lifecycle actions such as deletion of old indices based on age.
- **logstash-\*** — the index pattern used by OpenG2P's logging pipeline for log indices in OpenSearch.

## Cross-references

- OpenG2P Logging infrastructure (monitoring and reporting)
- Social Registry deployment
- PBMS (Payments and Beneficiary Management System) deployment
- Rancher UI (used for Fluentd installation)
- OpenSearch ISM plugin

## Notes for synthesis

- The source references an archived path for Social Registry deployment (`_archive/social-registry/deployment/`), which may be outdated.
- No version numbers or Helm chart details are given for Fluentd or OpenSearch installations.
- The ISM policy example hardcodes a 3-day retention period; the source does not state whether this is the recommended default or merely an illustrative example.
