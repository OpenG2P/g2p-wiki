---
title: Istio Setup — OpenG2P Cluster
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-cluster-setup-istio
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/istio.md
related: []
tags:
  - deployment
  - istio
  - service-mesh
  - ingress
  - kubernetes
  - networking
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: d814b7230ac1b1e6d656dcb8a0bb84e29689090a4e4480c112fafc9bd9ca5fb6
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/istio
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/istio.md`, part of the OpenG2P deployment documentation covering base infrastructure for the OpenG2P cluster.

## Summary

This source describes how Istio is used and installed in OpenG2P Kubernetes clusters. OpenG2P currently uses Istio primarily for its Ingressgateway component to route external traffic into Kubernetes services, though Istio's full service-mesh capabilities (mTLS, traffic management, observability) are available as well. Installation is performed via `istioctl` with a provided operator YAML, with an alternative path for Rancher clusters. After installing the operator, each namespace requires a gateway configured for its domain hostname using a templated YAML file from the `openg2p-deployment` repository.

## Key claims

- OpenG2P uses the Istio Ingressgateway component to route external traffic into Kubernetes services.
- Installation installs three components: Istio Operator, Istio Service Mesh, and Istio Ingressgateway.
- The standard install command is `istioctl install -f istio-operator.yaml` run from the `kubernetes/istio` directory of the `openg2p-deployment` repository.
- Rancher clusters use an alternative command: `kubectl apply -f istio-ef-spdy-upgrade.yaml`.
- Namespace setup (creating an Istio gateway per namespace per domain) is skipped for Rancher clusters.
- Namespace gateway configuration is applied via `envsubst < istio-gateway.yaml | kubectl apply -f -` with environment variables `NS`, `HOSTNAME`, and `WILDCARD_HOSTNAME`.
- Istio offers advanced capabilities not currently mandated but available: load balancing, retries and failovers, fault injection, canary and A/B deployments, mTLS encryption, authentication and authorisation, access control, rate limiting, and observability via Kiali.

## Terminology introduced

- **Istio Operator** — the Kubernetes operator managing Istio installation and lifecycle.
- **Ingressgateway** — the Istio component that routes external traffic into cluster services; the currently active use of Istio in OpenG2P.
- **istiod** — the Istio control-plane pod; its readiness is a prerequisite for the gateway to function.
- **Istio gateway (per namespace)** — a namespace-scoped Istio gateway resource binding a hostname and wildcard hostname to a specific namespace, created from `istio-gateway.yaml`.
- **Kiali** — an Istio integration tool for visualising and monitoring service-to-service traffic in real time.

## Cross-references

- `openg2p-deployment` GitHub repository (specifically the `kubernetes/istio` directory containing `istio-operator.yaml`, `istio-ef-spdy-upgrade.yaml`, and `istio-gateway.yaml`)
- Rancher cluster setup (referenced as an alternative deployment target with a different installation path)
- Kubernetes namespace and Rancher project creation (prerequisite for namespace gateway setup)

## Notes for synthesis

- The source states Istio is used "currently" only for Ingressgateway, implying the broader mesh features (mTLS, observability, policy) are not yet enabled in production OpenG2P deployments — synthesis passes should not assume full mesh functionality is active.
- No version of Istio is specified; the entity page for this component should flag version as unknown pending a deeper read of `istio-operator.yaml`.
- The distinction between standard and Rancher cluster installation paths suggests two deployment profiles exist; the cross-repo synthesis pass should reconcile this with any Rancher-specific entity or comparison pages.
