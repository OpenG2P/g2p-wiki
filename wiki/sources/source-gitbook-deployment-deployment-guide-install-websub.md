---
title: Install WebSub — Deployment Guide
type: source
slug: source-gitbook-deployment-deployment-guide-install-websub
sources:
  - gitbook/deployment/deployment-guide/install-websub.md
related:
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-pbms
tags:
  - websub
  - deployment
  - kafka
  - keycloak
  - rancher
  - helm
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b6901cc84105e3ee04b84864c6e8e76be11b6e59760506550294193cef60e1f9
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/install-websub
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/install-websub.md` in the OpenG2P documentation repository.

## Summary

This page is a step-by-step operator guide for installing WebSub into an existing OpenG2P namespace via the Rancher UI and the `openg2p-helm` Helm repository. WebSub is not installed with its bundled Kafka; instead it is wired to an already-running Kafka service (e.g., `social-registry-kafka`) that is co-located in the same namespace as the OpenG2P module it serves. After installation, the operator must create and assign specific Keycloak realm roles to the service account of the target module client (`openg2p-sr-<ns>` for Social Registry, `openg2p-pbms-<ns>` for PBMS) so that the module is authorised to publish WebSub events.

## Key claims

- WebSub is installed from the `openg2p-extras` Helm repository at `https://openg2p.github.io/openg2p-helm/rancher`.
- The bundled Kafka sub-chart must be disabled (`kafka.enabled: false`) in values.yaml during installation.
- The `kafkaInstallationName` value must be set to the name of the existing Kafka service in the namespace (e.g., `social-registry-kafka`); the default templated value is commented out and replaced.
- Post-installation, four realm roles must be created in Keycloak and assigned to the Social Registry service account: `PUBLISH_WEBSUB_GROUP_CREATED_ALL_INDIVIDUAL`, `PUBLISH_WEBSUB_GROUP_UPDATED_ALL_INDIVIDUAL`, `PUBLISH_WEBSUB_INDIVIDUAL_CREATED_ALL_INDIVIDUAL`, `PUBLISH_WEBSUB_INDIVIDUAL_UPDATED_ALL_INDIVIDUAL`.
- The role naming convention for WebSub publish authorisation is `PUBLISH_<event_name>_ALL_INDIVIDUAL`; new events require new roles following this pattern.
- For PBMS integration the same realm roles are assigned to the `openg2p-pbms-<ns>` client instead.

## Terminology introduced

- **WebSub** — an OpenG2P pub/sub component deployed alongside Social Registry or PBMS to relay registry change events.
- **kafkaInstallationName** — the Helm/Kubernetes service name of the Kafka instance WebSub should connect to; must match an existing service in the namespace.
- `PUBLISH_<event_name>_ALL_INDIVIDUAL` — the Keycloak realm role naming pattern that grants a service account permission to publish a specific WebSub event type.

## Cross-references

- Social Registry (OpenG2P module) — primary consumer of this WebSub installation path.
- PBMS (Payments and Benefits Management System) — alternate consumer; uses `openg2p-pbms-<ns>` Keycloak client.
- Keycloak — identity provider used for service-account-based publish authorisation.
- Kafka — message broker; WebSub depends on an existing Kafka deployment in the same namespace.
- Rancher — Kubernetes management UI used to install and configure WebSub via Helm charts.

## Notes for synthesis

- The guide assumes Kafka is already running in the namespace (installed by Social Registry or another module); it gives no guidance on what to do if Kafka is absent.
- No version pinning for the WebSub chart is mentioned; the chart version pulled from `openg2p-extras` is whatever is current at install time — a potential reproducibility gap.
- The post-install role list covers only individual and group created/updated events; deletion events are absent and are presumably handled by the "add roles accordingly" note, but no deletion event names are given.
