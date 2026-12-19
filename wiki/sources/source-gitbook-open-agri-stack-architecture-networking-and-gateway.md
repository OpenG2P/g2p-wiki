---
title: 'OpenAgriStack: Networking and Gateway'
type: source
slug: source-gitbook-open-agri-stack-architecture-networking-and-gateway
sources:
  - gitbook/open-agri-stack/architecture/networking-and-gateway.md
related: []
tags:
  - open-agri-stack
  - networking
  - gateway
  - ingress
  - istio
  - nginx
  - partner-management
  - composite
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: a27d41f95794a67f0b74b4cc9cc1f0ef13e4b2b27d90b67f7f43ee2505a5388d
source_urls:
  - >-
    https://docs.openg2p.org/latest/open-agri-stack/architecture/networking-and-gateway
---
## Origin

GitBook page at `gitbook/open-agri-stack/architecture/networking-and-gateway.md`, part of the OpenAgriStack architecture documentation.

## Summary

OpenAgriStack fulfils API gateway functions through the standard OpenG2P deployment ingress (Nginx + Istio) rather than a dedicated gateway product. Partner authentication is handled at the service layer via signature verification against Partner Management. Access control at the Exchange is policy-based per use case in the Composite; at department registries it is signature-plus-consent-based, with only consented data scopes returned. Rate limiting uses per-partner, per-use-case counters in Redis (daily quotas are marked to-do). Cross-install communication uses public hostnames with signed requests and Partner Management keys — no shared Keycloak tokens — meaning each install is treated as a partner of the services it calls.

## Key claims

- Nginx and Istio (VirtualService per service) provide the single public entry point, TLS, and routing — no separate API gateway product is deployed.
- Partner authentication is per-service: each service verifies the partner's signature over the request body against its own Partner Management instance.
- The Composite enforces per-partner, per-use-case rate limits counted across pods in Redis; an optional edge limit on the Istio ingress route is off by default; daily quotas are not yet implemented.
- Department registries' partner APIs are not network-restricted to the Composite — departments can serve their own partners directly and may add an IP allow-list or WAF.
- Audit events from every hop are stored in the Audit Manager.
- Inter-service mTLS, timeouts, retries, and circuit breaking are handled by Istio.
- Calls between installs use public hostnames with signed requests; no secrets are exchanged and Keycloak tokens are not shared across installs.
- The Composite's internal API (`/composite/v1/internal`) is never exposed on its public hostname.
- A dedicated gateway product is recommended only if many partner-facing APIs from different teams need a common portal, keys, analytics, or billing, or if a national API gateway is mandated — in which case it would sit in front of the Composite unchanged.
- Mutual TLS between departments (a gateway between installs) is on the roadmap but not yet built.

## Terminology introduced

- **Composite** — the Exchange-layer service that aggregates registry calls and enforces per-partner, per-use-case policies.
- **Partner Management** — the service holding partner keys and use-case policies; used by every service for signature verification.
- **Partner Consent Portal** — partner-facing portal at the Exchange install, exposed on the public ingress.
- **VirtualService** — Istio routing construct; one is created per service.
- **Exchange** — the central install in the OpenAgriStack topology that hosts the Composite and Exchange-level Consent Manager.

## Cross-references

- OpenG2P deployment model (Nginx, Istio ingress gateway)
- Partner Management service
- OpenAgriStack Composite (rate limiting, describe endpoints)
- OpenAgriStack Consent Manager (partner API, partner consent portal)
- Audit Manager
- OpenAgriStack Partner Integration Guide
- OpenAgriStack deployment chart settings (hostnames and ingress)
- OpenAgriStack Roadmap (mTLS gateway between departments)

## Notes for synthesis

- Daily quotas are explicitly marked "to do" — any entity page covering the Composite or rate limiting should flag this as an open gap.
- The document is marked "status: decided; built except where marked 'to do'", so the core networking topology can be treated as implemented; only the daily-quota feature is pending.
- The design decision to avoid a gateway product is documented with an explicit rationale (only warranted for multi-team portals or mandated national gateway) — worth capturing in an entity or concept page on the Composite or OpenAgriStack architecture.
