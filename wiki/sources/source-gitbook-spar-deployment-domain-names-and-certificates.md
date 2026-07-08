---
title: 'SPAR Deployment: Domain Names and Certificates'
type: source
slug: source-gitbook-spar-deployment-domain-names-and-certificates
sources:
  - gitbook/spar/deployment/domain-names-and-certificates.md
related:
  - entity-openg2p-deployment
  - entity-spar
tags:
  - spar
  - deployment
  - networking
  - ssl
  - dns
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: de8fac93a57c4915013671f91e47e739a67425e4dd67ac5bc68d0652f3e42268
source_urls:
  - >-
    https://docs.openg2p.org/latest/spar/deployment/domain-names-and-certificates
---
## Origin

GitBook page at `gitbook/spar/deployment/domain-names-and-certificates.md`, part of the SPAR deployment guide.

## Summary

This page defines the hostname naming convention and Helm value keys for SPAR components, and briefly covers SSL certificate requirements. The recommended domain pattern is `<component>.<environment>.<org-domain>.<tld>`. Two components are called out: the SPAR Mapper Partner API and the Beneficiary Portal API, each with its own Helm value for the hostname. All component domains resolve to the Nginx IP that fronts the Istio Ingress gateway on the OpenG2P Cluster. SSL certificates must be provisioned externally, with a wildcard cert per environment being the recommended approach.

## Key claims

- Recommended hostname pattern: `<component>.<environment>.<your org domain>.<tld>`.
- SPAR Mapper Partner API hostname is set via Helm value `sparMapperAPI.sparHostname`; default example is `spar.trial.openg2p.org`.
- Beneficiary Portal API hostname is set via Helm value `benePortalAPI.benePortalHostname`; default example is `beneficiary.trial.openg2p.org`.
- All SPAR component domains point to the Nginx IP, which routes traffic to the Istio Ingress gateway on the OpenG2P Cluster.
- SSL certificates must cover all component domains; a wildcard certificate per environment (e.g. `*.dev.openg2p.org`) is the recommended approach.

## Terminology introduced

- `sparMapperAPI.sparHostname` — Helm value key for the SPAR Mapper Partner API hostname.
- `benePortalAPI.benePortalHostname` — Helm value key for the Beneficiary Portal API hostname.
- `trial` — the environment segment used in the default/example domain names throughout this guide.

## Cross-references

- SPAR Mapper Partner API
- Beneficiary Portal API
- OpenG2P Cluster (base infrastructure)
- Nginx ingress
- Istio Ingress gateway

## Notes for synthesis

The page only documents two SPAR components with explicit Helm hostname values; it is unclear whether additional SPAR components (e.g. a self-service portal or admin UI) also require separate hostnames but are omitted here. The certificate provisioning mechanism (e.g. cert-manager, manual upload, ACM) is not described — only the requirement for a wildcard cert is stated. Cross-reference with the broader SPAR deployment guide and the OpenG2P Cluster base infrastructure docs to determine the full component list and cert provisioning path.
