---
title: 'G2P Bridge Deployment: Domain Names and Certificates'
type: source
slug: source-gitbook-g2p-bridge-deployment-domain-names-and-certificates
sources:
  - gitbook/g2p-bridge/deployment/domain-names-and-certificates.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
tags:
  - g2p-bridge
  - deployment
  - networking
  - certificates
  - helm
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 44f3429e91d2b3996ae57df062fa8d109d75073548cf17e199434e2814b52357
source_urls:
  - >-
    https://docs.openg2p.org/latest/g2p-bridge/deployment/domain-names-and-certificates
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/domain-names-and-certificates.md`, part of the G2P Bridge deployment guide.

## Summary

This page describes the hostname naming convention and SSL certificate requirements for a G2P Bridge deployment. Hostnames follow the pattern `<component>.<environment>.<org-domain>.<tld>` and are derived by default from the Kubernetes install namespace via the Helm value `.Release.Namespace`. Three components require hostnames: the G2P Bridge Partner API, the Beneficiary Portal API, and the bundled Example Bank API. All hostnames resolve to the Nginx IP that routes traffic through the Istio Ingress gateway on the OpenG2P cluster. SSL certificates should be wildcard certificates covering the deployment domain (e.g., `*.dev.openg2p.org`).

## Key claims

- The recommended hostname pattern is `<component>.<environment>.<org-domain>.<tld>`.
- Helm derives every hostname from the install namespace (`.Release.Namespace`) by default; no overrides are required unless a hostname segment must differ from the namespace.
- `global.namespace` can be overridden to change the hostname segment independently of the Kubernetes namespace; individual hostnames can also be overridden separately.
- Three Helm values control hostnames: `global.g2pBridgeHostname` (Partner API), `global.benePortalHostname` (Beneficiary Portal API), and `global.exampleBankHostname` (Example Bank API).
- All three hostnames must point to the Nginx IP of the server that routes to the Istio Ingress gateway on the OpenG2P cluster.
- SSL certificates are required for all three domains; a wildcard certificate for the deployment domain (e.g., `*.dev.openg2p.org`) is the recommended approach.

## Terminology introduced

- `global.g2pBridgeHostname` — Helm value controlling the G2P Bridge Partner API hostname.
- `global.benePortalHostname` — Helm value controlling the Beneficiary Portal API hostname.
- `global.exampleBankHostname` — Helm value controlling the bundled Example Bank API hostname.
- `global.namespace` — Helm value that overrides the namespace-derived hostname segment without changing the Kubernetes namespace.
- Example Bank API — a bundled component shipped with G2P Bridge, used for testing/demo purposes; has its own hostname.

## Cross-references

- G2P Bridge (the module being deployed)
- Beneficiary Portal API (a G2P Bridge component)
- OpenG2P Cluster (base infrastructure that hosts the Nginx/Istio ingress layer)
- Istio Ingress gateway
- Nginx (reverse proxy / virtual host layer in front of Istio)

## Notes for synthesis

- The Example Bank API is described as "bundled," suggesting it is a test/demo artefact rather than a production dependency; entity synthesis should flag this distinction.
- The source does not explain how certificates are provisioned (Let's Encrypt, manual, cert-manager) — only that wildcard certs are required. Cross-reference with any deployment guide covering SSL provisioning (e.g., the Let's Encrypt / ACM certificate pages in the deployment guides).
- No mention of HTTPS termination point (Nginx vs Istio); may be clarified in a separate infrastructure page.
