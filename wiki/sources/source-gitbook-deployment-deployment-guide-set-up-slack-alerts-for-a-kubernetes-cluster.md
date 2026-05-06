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
  - alerting
  - slack
  - prometheus
  - alertmanager
  - monitoring
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 320ab29e7bb87fd775f3a87aaa1451709b045db4347ef0ba4d508acae726de18
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/set-up-slack-alerts-for-a-kubernetes-cluster
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/set-up-slack-alerts-for-a-kubernetes-cluster.md`.

## Summary

This guide explains how to configure Slack alerts for a Kubernetes cluster using Prometheus Alertmanager. It requires a Kubernetes cluster with Prometheus and Alertmanager installed (included by default with `cattle-monitoring-system`), a Slack workspace, and permissions to manage Slack webhooks. The procedure involves creating a Slack Incoming Webhook, cloning the `openg2p-deployment` alerting repository, updating `alertmanager.yaml` with the webhook URL and target channel, optionally customising alert routes and receivers, and running `install.sh` to apply the configuration. Default alerting rules from Rancher's monitoring package are available; the `custom-alerts` directory provides sample custom rules for modification.

## Key claims

- Prometheus and Alertmanager are installed by default when installing `cattle-monitoring-system` on a Kubernetes cluster.
- Slack alerts are enabled by creating a Slack Incoming Webhook URL via the Slack API and configuring it in `alertmanager.yaml`.
- The `slack_api_url` and `channel` fields in `alertmanager.yaml` must be updated with the webhook URL and the target Slack channel.
- Alert routes and receivers in `alertmanager.yaml` can be customised; the guide shows suppressing the `Watchdog` alertname by routing it to a `null` receiver.
- The `openg2p-deployment` repository on GitHub contains an `alerting` directory with the configuration files and an `install.sh` script to deploy them.
- A `patch-cluster-name.yaml` file must be updated with the cluster name before applying the configuration.
- After applying, the Alertmanager service must be restarted on the Kubernetes cluster, and alerts should be verified via the Prometheus UI and by checking Slack for notifications.

## Terminology introduced

- **cattle-monitoring-system** — the Rancher-provided monitoring package that bundles Prometheus and Alertmanager into a Kubernetes cluster by default.
- **Incoming Webhook** — a Slack mechanism that provides a URL endpoint to which external services can POST messages to deliver notifications to a specific channel.
- **Watchdog** — a default Prometheus alert rule; the guide demonstrates routing it to a `null` receiver to suppress it from appearing in Slack.

## Cross-references

- OpenG2P deployment repository (`openg2p-deployment`), specifically the `alerting` directory with `alertmanager.yaml`, `patch-cluster-name.yaml`, `custom-alerts/`, and `install.sh`.
- Prometheus and Alertmanager (external monitoring tools installed via `cattle-monitoring-system`).
- Rancher monitoring package (`cattle-monitoring-system`).

## Notes for synthesis

- The guide references a specific GitHub repository (`OpenG2P/openg2p-deployment`) branch (`main`) and path (`alerting/`); entity pages for `openg2p-deployment` should link to this directory.
- No version numbers are specified for Prometheus, Alertmanager, or Rancher; confidence in version-specific behaviour is therefore limited.
- The procedure assumes the reader has cluster-level access to restart services but does not detail how to restart the Alertmanager service (e.g., `kubectl rollout restart`).
