---
title: Set Up Slack Alerts for a Kubernetes Cluster
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-set-up-slack-alerts-for-a-kubernetes-cluster
sources:
  - >-
    gitbook/deployment/deployment-guide/set-up-slack-alerts-for-a-kubernetes-cluster.md
related: []
tags:
  - deployment
  - kubernetes
  - monitoring
  - alerting
  - slack
  - prometheus
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 320ab29e7bb87fd775f3a87aaa1451709b045db4347ef0ba4d508acae726de18
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/set-up-slack-alerts-for-a-kubernetes-cluster
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/set-up-slack-alerts-for-a-kubernetes-cluster.md`.

## Summary

This guide describes how to configure Slack alerting for a Kubernetes cluster using Prometheus Alertmanager. It assumes Prometheus and Alertmanager are already installed (bundled by default with `cattle-monitoring-system` via Rancher). The procedure involves creating a Slack Incoming Webhook, cloning the `openg2p-deployment` alerting repository, updating Alertmanager configuration with the webhook URL and target channel, optionally adding custom alert rules, and running an install script to apply the configuration to the cluster.

## Key claims

- Prometheus and Alertmanager are installed by default when `cattle-monitoring-system` is deployed (Rancher-managed clusters).
- Alertmanager configuration lives in a dedicated repository: `github.com/OpenG2P/openg2p-deployment` under the `alerting/` directory.
- Slack integration requires creating a Slack Incoming Webhook and copying its URL into `alertmanager.yaml` under the `slack_api_url` field alongside the target `channel`.
- The `routes` and `receivers` sections of `alertmanager.yaml` control which alerts are routed to Slack; the example suppresses the `Watchdog` alert by routing it to a `null` receiver.
- Rancher's monitoring package ships default alerting rules sufficient for most use cases; custom alerts are provided as samples in the `custom-alerts/` directory of the repository.
- Cluster name must be set in `patch-cluster-name.yaml` before applying.
- Configuration is applied by running `install.sh`, followed by restarting the Alertmanager service on the cluster.

## Terminology introduced

- **cattle-monitoring-system** — Rancher's monitoring stack that bundles Prometheus and Alertmanager into Kubernetes clusters.
- **Incoming Webhook** — Slack mechanism for posting messages to a channel from external services, used here as the Alertmanager notification endpoint.
- **Watchdog alert** — A synthetic Prometheus alert used to confirm the alerting pipeline is alive; the guide routes it to a `null` receiver to suppress spurious Slack notifications.

## Cross-references

- Prometheus Alertmanager
- Rancher (cattle-monitoring-system)
- OpenG2P deployment repository (`openg2p-deployment`)
- Kubernetes

## Notes for synthesis

- The guide is operational/procedural and does not describe what alert rules OpenG2P ships beyond noting that Rancher defaults are "often sufficient." The custom alerts in `custom-alerts/` are not enumerated — a future synthesis pass could read that directory for specifics.
- No version pins are mentioned for Prometheus, Alertmanager, or the monitoring stack, so compatibility requirements are unstated.
