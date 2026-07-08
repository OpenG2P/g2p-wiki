---
title: 'PBMS Deployment: Domain Names and Certificates'
type: source
slug: source-gitbook-pbms-deployment-domain-names-and-certificates
sources:
  - gitbook/pbms/deployment/domain-names-and-certificates.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - pbms
  - deployment
  - networking
  - tls
  - dns
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 0f534489b0fe8411b6459cd782ce077c85b1a7b40e62919464c3fdb7aecd6fc1
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/deployment/domain-names-and-certificates
---
## Origin

GitBook page at `gitbook/pbms/deployment/domain-names-and-certificates.md`, part of the PBMS deployment documentation.

## Summary

This source documents the DNS naming convention and SSL certificate requirements for deploying PBMS. It prescribes a four-part subdomain pattern (`<component>.<environment>.<org-domain>.<tld>`) and names two PBMS-specific components that require domains: the main PBMS service and the PBMS background task service. All domains route through Nginx (as a virtual host) to the Istio Ingress gateway on the OpenG2P Cluster. SSL coverage is expected via a wildcard certificate scoped to the environment subdomain.

## Key claims

- Recommended domain naming convention: `<component>.<environment>.<your org domain>.<tld>`.
- Two PBMS components require dedicated domains: `pbms.<env>.<domain>` and `pbms-bg-task.<env>.<domain>`.
- All PBMS domains resolve to the Nginx IP that acts as a virtual host routing traffic to the Istio Ingress gateway on the OpenG2P Cluster.
- SSL certificates must be provisioned for all component domains; wildcard certificates (e.g., `*.dev.openg2p.org`) are the recommended approach.

## Terminology introduced

- **PBMS Background Tasks** — a distinct PBMS sub-component with its own domain entry (`pbms-bg-task`), implying it runs as a separate service from the main PBMS.
- **OpenG2P Cluster** — the shared Kubernetes infrastructure underpinning PBMS deployment, referenced as the terminal destination for ingress traffic.

## Cross-references

- PBMS (Programmer Benefit Management System) — the primary module being deployed.
- OpenG2P Cluster — base infrastructure layer receiving routed traffic via Istio Ingress gateway.
- Nginx — used as the virtual host / reverse proxy layer in front of Istio.
- Istio Ingress gateway — service mesh ingress that receives traffic forwarded by Nginx.

## Notes for synthesis

- The source is minimal and prescriptive rather than explanatory — it does not explain why background tasks are separated into their own domain (likely separate Kubernetes service/deployment). Entity synthesis for PBMS should note this two-component deployment shape.
- No detail on certificate provisioning mechanism (Let's Encrypt, ACM, manual) — other deployment guide sources in `gitbook/deployment/deployment-guide/` cover this (e.g., `ssl-certificates-using-letsencrypt.md`).
