---
title: Set Up ClamAV Virus Scanning for Incoming Traffic
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic
sources:
  - >-
    gitbook/deployment/deployment-guide/set-up-clamav-virus-scanning-for-incoming-traffic.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - security
  - virus-scanning
  - clamav
  - kubernetes
  - istio
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 26d114346e29dc0df691e98388dfd5b7b4ef541c805654974f84b517697b03d8
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/set-up-clamav-virus-scanning-for-incoming-traffic
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/set-up-clamav-virus-scanning-for-incoming-traffic.md`.

## Summary

This guide describes how to enable ClamAV-based virus scanning for HTTP ingress traffic to OpenG2P modules running on Kubernetes. The architecture uses Clammit as a proxy: all incoming traffic is routed through Clammit, which submits request payloads to ClamAV for scanning before forwarding clean requests to the backend service and blocking infected ones. A single ClamAV + Clammit installation serves the entire Kubernetes cluster and can be scaled independently. The configuration is done at the Istio Virtual Service level by redirecting traffic to the Clammit service and setting an `x-clammit-backend` header that tells Clammit where to forward clean requests.

## Key claims

- Virus scanning applies only to external HTTP ingress traffic; service-to-service traffic is not covered.
- One ClamAV + Clammit installation is sufficient for the entire Kubernetes cluster across all namespaces/sandboxes.
- ClamAV is installed via the Wiremind Helm chart in a dedicated `clamav-system` namespace.
- Clammit is installed from the OpenG2P Helm repo (`openg2p/clammit`) also in `clamav-system`.
- Virus-scan routing is configured per-service at the Istio Virtual Service level: the destination host/port is changed to `clammit.clamav-system.svc.cluster.local:80` and the original destination is encoded in the `x-clammit-backend` request header.
- If a virus is found, Clammit denies the request; if none found, it forwards to the backend.

## Terminology introduced

- **Clammit** — a proxy component that sits in front of a backend service, submits requests to ClamAV for scanning, and either forwards or rejects them based on scan results.
- **`x-clammit-backend`** — HTTP request header used to specify the original backend destination so Clammit knows where to forward clean traffic.
- **`clamav-system`** — the dedicated Kubernetes namespace where ClamAV and Clammit are installed cluster-wide.

## Cross-references

- OpenG2P modules (e.g., Social Registry Odoo) — modules whose Istio Virtual Services are reconfigured to route through Clammit
- Istio Virtual Services — the Kubernetes resource edited to enable per-service virus scanning
- OpenG2P Helm charts (`openg2p/clammit`) — used for Clammit installation
- Wiremind Helm charts — used for ClamAV installation on Kubernetes
- Rancher — UI used to navigate and edit Istio Virtual Service YAML

## Notes for synthesis

- The guide is purely operational/deployment-focused; it does not describe which OpenG2P modules have virus scanning enabled by default or whether it is recommended to enable it everywhere.
- No mention of performance impact or recommended resource sizing for the ClamAV/Clammit deployment, which may be a gap for operators planning capacity.
- The `x-clammit-backend` header format in the example (`http://social-registry-odoo.dev`) omits the port number, while the prose describes including `{destination_port}`; this minor inconsistency may confuse operators.

## Links in the source

- [Helm chart & Docker source code](https://github.com/openg2p/clammit-k8s)
