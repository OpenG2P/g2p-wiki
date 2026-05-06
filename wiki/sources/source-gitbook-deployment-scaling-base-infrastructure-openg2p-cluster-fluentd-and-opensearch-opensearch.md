---
title: 'Source: OpenSearch Deployment (Deprecated)'
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-fluentd-and-opensearch-opensearch
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/fluentd-and-opensearch/opensearch.md
related: []
tags:
  - deployment
  - logging
  - opensearch
  - fluentd
  - deprecated
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 00d465c00af72404378a325001c6c4cb9130b7c01f2f1a3302af2b1732d9d885
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/openg2p-cluster/fluentd-and-opensearch/opensearch
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/fluentd-and-opensearch/opensearch.md`, part of the OpenG2P deployment documentation for the base infrastructure logging stack.

## Summary

This page is an explicitly deprecated deployment guide for OpenSearch as a log-search backend in the OpenG2P cluster. Logs captured by Fluentd from various components are pushed to OpenSearch for search, display, and reporting. The guide is marked deprecated because OpenSearch is now directly installable alongside OpenG2P Modules, making this standalone procedure obsolete. The original procedure involved cloning the `openg2p-deployment` repository, running an `install.sh` script with a sandbox hostname, and then separately running `opensearch-ism-script.sh` to configure an Index State Management (ISM) policy that auto-deletes `logstash` indices after 3 days. Sections on dashboards, access control on dashboards, and TraceId are marked as TBD and contain no content.

## Key claims

- OpenSearch is no longer deployed via this standalone guide; it is now directly installable with OpenG2P Modules.
- This page will soon be removed from documentation.
- Fluentd pushes logs from different OpenG2P components to OpenSearch for search, display, and reports.
- Installation required: `kubectl`, `istioctl`, `helm`, `jq`, `curl`, `wget`, `git`, `bash`, `envsubst`.
- Keycloak is a prerequisite for authentication and sign-in to the OpenSearch UI.
- Installation is performed by cloning `https://github.com/openg2p/openg2p-deployment` and running `install.sh` from the `kubernetes/logging` directory with a `SANDBOX_HOSTNAME` environment variable.
- An ISM policy script (`opensearch-ism-script.sh`) configures automatic deletion of `logstash` indices after 3 days (configurable minimum age).

## Terminology introduced

- **ISM (Index State Management)** — OpenSearch plugin responsible for automatically managing index lifecycle, including deletion of old `logstash` indices.
- **logstash indices** — the index pattern used in OpenSearch to store log data forwarded by Fluentd.

## Cross-references

- Fluentd (sibling page in the same section — the log-capture component that feeds OpenSearch)
- OpenSearch (`opensearch.org`) — the external search and analytics engine used
- Keycloak — referenced as authentication provider for OpenSearch UI access
- openg2p-deployment repository (`github.com/openg2p/openg2p-deployment`) — source of the `install.sh` and ISM scripts

## Notes for synthesis

- This entire page is deprecated; entity or concept pages covering the logging stack should note that OpenSearch installation is now bundled with OpenG2P Modules, not deployed separately via this guide.
- Dashboard configuration and TraceId sections are TBD with no substantive content — no claims can be derived from them.
- The broken internal link to Keycloak (`/broken/pages/dQgqgbcQa7z1dRigG2lV`) indicates a GitBook link resolution failure; the intent is clear (Keycloak for auth) but the canonical page reference is unresolved.
