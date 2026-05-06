---
title: Set up ClamAV Virus Scanning for Incoming Traffic
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic
sources:
  - >-
    gitbook/deployment/deployment-guide/set-up-clamav-virus-scanning-for-incoming-traffic.md
related: []
tags:
  - deployment
  - security
  - virus-scanning
  - clamav
  - clammit
  - kubernetes
  - istio
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 26d114346e29dc0df691e98388dfd5b7b4ef541c805654974f84b517697b03d8
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/set-up-clamav-virus-scanning-for-incoming-traffic
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/set-up-clamav-virus-scanning-for-incoming-traffic.md`.

## Summary

This guide describes how to set up ClamAV antivirus scanning for HTTP ingress traffic on OpenG2P modules running in Kubernetes. The architecture routes all incoming traffic through Clammit (a proxy), which forwards requests to ClamAV for scanning; clean requests are forwarded to the backend service while infected requests are denied. A single ClamAV + Clammit installation in the `clamav-system` namespace serves the entire cluster across all namespaces. Virus scanning is wired per-service by modifying Istio Virtual Service YAML to redirect traffic to the Clammit service and setting an `x-clammit-backend` header pointing to the original destination.

## Key claims

- This setup applies only to ingress (external HTTP) traffic scanning; service-to-service traffic is not covered.
- One ClamAV + Clammit deployment in `clamav-system` namespace is sufficient for the entire Kubernetes cluster and can be scaled independently.
- ClamAV is installed using the Wiremind Helm chart (`wiremind/clamav`) from `https://wiremind.github.io/wiremind-helm-charts`.
- Clammit is installed using the OpenG2P Helm chart (`openg2p/clammit`) from `https://openg2p.github.io/openg2p-helm`.
- Per-service virus scanning is enabled by editing the Istio Virtual Service for that service: the route destination is changed to `clammit.clamav-system.svc.cluster.local:80`, and the original backend is passed via the `x-clammit-backend` request header.
- The OpenG2P Clammit Helm chart and Docker source code are maintained at `https://github.com/openg2p/clammit-k8s`.

## Terminology introduced

- **Clammit** — a proxy service that intercepts HTTP requests, submits them to ClamAV for virus scanning, and either forwards or rejects them based on the result.
- **ClamAV** — open-source antivirus engine used to perform the actual virus scan.
- **`x-clammit-backend`** — HTTP request header used to tell the Clammit proxy where to forward a clean (virus-free) request.
- **`clamav-system`** — the Kubernetes namespace designated for the shared ClamAV and Clammit installation.

## Cross-references

- Istio Virtual Services (used to route per-service traffic through Clammit)
- Rancher (used as the UI for managing namespaces, Istio Virtual Services, and access control)
- Social Registry Odoo module (used as the example service in the configuration walkthrough)
- OpenG2P Helm chart repository (`openg2p/clammit`)
- Wiremind Helm chart repository (`wiremind/clamav`)

## Notes for synthesis

- The guide explicitly scopes the solution to ingress traffic only; there is no mention of how to handle virus scanning for inter-service (east-west) traffic, which may be a gap worth tracking.
- The `x-clammit-backend` header value in the "After" example (`http://social-registry-odoo.dev`) appears to omit the port number that was shown in the general instructions; this minor inconsistency in the example YAML may confuse implementers.
