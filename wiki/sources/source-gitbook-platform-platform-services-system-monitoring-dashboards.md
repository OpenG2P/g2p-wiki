---
title: Dashboards & Viewing Logs — OpenG2P System Monitoring
type: source
slug: source-gitbook-platform-platform-services-system-monitoring-dashboards
sources:
  - gitbook/platform/platform-services/system-monitoring/dashboards.md
related:
  - entity-openg2p-deployment
tags:
  - monitoring
  - grafana
  - loki
  - logging
  - observability
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8acada6bd5a202deb60f9907abaf5b9b11afcb03062bd198b76b8d15702ddbf3
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/system-monitoring/dashboards
---
## Origin

GitBook page at `gitbook/platform/platform-services/system-monitoring/dashboards.md` — a how-to companion to the System Monitoring overview, covering Grafana dashboard usage and ad-hoc log querying via Loki Explore.

## Summary

A pre-built Grafana dashboard named "OpenG2P — Logs & Health" is provisioned automatically and combines Loki log data with Prometheus health metrics in a single view. The dashboard surfaces at-a-glance health stats, log volume by namespace, error rate by service, top erroring pods, pod restart activity, and a live error log panel. Operators can add custom dashboards by dropping JSON files into the `charts/grafana-dashboards/dashboards/` directory. For ad-hoc investigation, Grafana Explore with the Loki datasource accepts LogQL queries across namespace, pod, container, deployment, and service labels. Live tail streaming is explicitly unsupported through the Rancher proxy due to WebSocket blocking; auto-refresh range queries are the recommended substitute.

## Key claims

- The dashboard `OpenG2P — Logs & Health` is provisioned automatically; operators find it by searching "OpenG2P" in Grafana Dashboards.
- The dashboard has seven named panels: Error lines (1h), CrashLooping pods, Total log rate, OOMKilled (1h), Log volume by namespace, Error rate by service, Top erroring pods (table), Pod restarts (15m), Recent errors (logs).
- Custom dashboards are imported automatically on next deploy by placing a `*.json` file in `charts/grafana-dashboards/dashboards/`; no Grafana restart is needed.
- Ad-hoc log queries use LogQL in Grafana Explore against the Loki datasource.
- Supported Loki labels for filtering: `k8s_namespace_name`, `k8s_pod_name`, `k8s_container_name`, `k8s_deployment_name`, `service_name`.
- Loki's Patterns tab auto-groups similar log lines into templates, enabling frequency-based triage without manual queries.
- The Grafana Live tail button does not work through the Rancher proxy (WebSocket requirement); auto-refresh range queries are the workaround.

## Terminology introduced

- **OpenG2P — Logs & Health** — the name of the auto-provisioned Grafana dashboard combining Loki and Prometheus panels.
- **LogQL** — the query language used in Grafana Explore to query Loki log data.
- **Patterns tab** — a Loki/Grafana feature that clusters similar log lines into templates for frequency-based analysis.
- **Rancher proxy** — the HTTP proxy through which Grafana is accessed in this deployment; it blocks WebSocket connections, breaking Live tail.

## Cross-references

- System Monitoring overview (README.md in the same gitbook section) — described as the concepts companion to this how-to.
- Grafana (observability UI — Dashboards and Explore).
- Loki (log aggregation backend).
- Prometheus (metrics/health backend).
- Rancher (Kubernetes management platform acting as proxy).
- eSignet (`esignet` — referenced as an example service in LogQL samples).

## Notes for synthesis

- The page is a how-to only; it defers all conceptual explanation to the sibling README. Any entity or concept page for system monitoring should link to that README as the primary source.
- The dashboard panel list is concrete and enumerable (nine panels), which is worth preserving exactly in a source page but should be characterised rather than re-listed in entity pages.
- The Rancher-proxy/WebSocket limitation is an operationally important constraint that is easy to miss; it should be surfaced in any deployment or observability entity page.
- No version numbers or install instructions are given — the provisioning mechanism (`charts/grafana-dashboards/dashboards/`) points at a Helm chart directory but the chart name is not stated explicitly.
