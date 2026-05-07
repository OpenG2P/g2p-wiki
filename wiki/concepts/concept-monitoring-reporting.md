---
title: Monitoring and Reporting
type: concept
slug: concept-monitoring-reporting
sources:
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/logging/flow.yaml
related:
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-iam-rbac
  - entity-openg2p-registry-gen2-deployment
tags:
  - monitoring
  - reporting
  - superset
  - kafka
  - opensearch
  - prometheus
  - grafana
  - fluentd
  - debezium
  - cdc
  - logging
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/templates/logging/flow.yaml
---
## Definition

OpenG2P provides three distinct monitoring and reporting capabilities: **programme-status reporting** via Apache Superset dashboards fed by a Kafka-based CDC pipeline, **real-time system health monitoring** via Prometheus and Grafana, and **system log aggregation** via Fluentd (or the Banzai Cloud Logging Operator) to OpenSearch. The reporting pipeline uses Debezium to capture database change events from PostgreSQL, routes them through Kafka Connect with custom Single Message Transforms (SMTs), and lands them in OpenSearch indexes. Superset connects to these indexes as SQL datasets. Dynamic Row Level Security in Superset is implemented by injecting Keycloak user attributes into SQL filter expressions at query time, enabling per-programme or per-geography data isolation without static role-to-row mappings. Prometheus and Grafana are cluster-wide tools installed once per cluster via Rancher. OpenG2P has developed seven custom Kafka SMTs under `org.openg2p.reporting.kafka.connect` to support its reporting pipeline.

## Where it appears

- [[source-gitbook-monitoring-and-reporting-readme]] — three monitoring pillars: programme monitoring (Superset), system health (Prometheus/Grafana), log aggregation (Fluentd/OpenSearch)
- [[source-gitbook-monitoring-and-reporting-reporting-framework-readme]] — CDC pipeline: PostgreSQL → Debezium → Kafka → Kafka Connect SMTs → OpenSearch indexes → Superset
- [[source-gitbook-monitoring-and-reporting-apache-superset-readme]] — Superset as the visualisation layer; pre-configured dashboards out of the box; SQL query-based datasets
- [[source-gitbook-monitoring-and-reporting-logging]] — Fluentd + OpenSearch log pipeline; structured JSON logs from Python `logging` module shipped to OpenSearch
- [[source-gitbook-monitoring-and-reporting-reporting-framework-kafka-connect-transform-reference]] — seven custom Kafka SMTs under `org.openg2p.reporting.kafka.connect`; Key and Value variants per transform
- [[source-gitbook-monitoring-and-reporting-reporting-framework-user-guides-connector-creation-guide]] — developer workflow for creating Debezium source connectors and OpenSearch Sink connectors per module
- [[source-gitbook-monitoring-and-reporting-apache-superset-user-guides-passing-custom-user-context-in-row-level-security]] — dynamic RLS in Superset via Keycloak user attribute injection; per-user filter expressions
- [[source-gitbook-monitoring-and-reporting-system-health]] — Prometheus and Grafana for server state and performance monitoring; installation via Rancher admin console
- [[source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-prometheus-and-grafana]] — Prometheus and Grafana deployed cluster-wide (once per cluster, not per namespace)
- [[entity-openg2p-registry-gen2-deployment]] — Banzai Cloud Logging Operator `Flow` resource routing JSON pod logs to a pre-existing `Output` resource (created by commons-base); per-deployment opt-in via `logging.enabled`

## Variants and decisions

- **CDC vs direct database queries in Superset**: Superset connects to OpenSearch indexes populated via Debezium CDC, not directly to PostgreSQL. This decouples reporting read load from the transactional database and enables near-real-time dashboards without impacting operational performance. Trade-off: pipeline latency and operational complexity of maintaining Kafka connectors.
- **Per-module connector setup**: Each module installs its own Debezium and OpenSearch Sink connectors as part of its Helm deployment. Adding a new module to reporting requires a connector creation step; there is no automatic inheritance from the commons layer.
- **Fluentd vs Banzai Cloud Logging Operator**: The Kubernetes-native deployment uses the Banzai Cloud Logging Operator (`Flow`/`Output` CRDs) rather than a standalone Fluentd DaemonSet. The `Output` resource is created by commons-base; individual module deployments create `Flow` resources that reference it.
- **Dynamic RLS over static roles**: Superset row-level security uses Keycloak JWT claims injected as Jinja expressions in SQL filters. This avoids maintaining a static role-to-row mapping table that would require updates whenever programme or geography assignments change.
- **OpenSearch for both logs and reporting**: OpenSearch serves dual duty — log aggregation (from Fluentd/Logging Operator) and reporting indexes (from Kafka/Debezium). These are in separate OpenSearch indexes but share the same cluster from the commons layer.

## Related concepts

- [[concept-openg2p-stack]] — Kafka, OpenSearch, PostgreSQL, and Prometheus are all stack-layer components
- [[concept-openg2p-deployment]] — monitoring tools are cluster-wide; installed once via Rancher, not per-namespace
- [[concept-iam-rbac]] — Keycloak user attributes drive Superset row-level security
