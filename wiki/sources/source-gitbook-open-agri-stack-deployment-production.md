---
title: 'Open Agri Stack: Production Deployment Guide'
type: source
slug: source-gitbook-open-agri-stack-deployment-production
sources:
  - gitbook/open-agri-stack/deployment/production.md
related: []
tags:
  - open-agri-stack
  - deployment
  - production
  - composite
  - consent-manager
  - rate-limiting
  - nginx
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: b9b83e858c4f6831182bb2741d0eba90a2292112074abbab21a00cafca1f2aa0
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/deployment/production'
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/production.md` — a production hardening guide for the Open Agri Stack install, listing every default that must change before going live.

## Summary

A production Open Agri Stack install differs from the demo in topology, capacity, signing keys, security posture, and cleanup. Each department and the Exchange typically run on separate clusters. The Exchange Consent Manager signing key must be replaced before install — the demo key is public and would allow anyone to forge consent tokens. The Composite service must run at least two replicas with a Pod Disruption Budget, and both nginx (per client IP) and the Istio edge rate limit (all partners together) must be configured to protect it. Partner Management and Consent Manager partner APIs have no login and must never be exposed on public routes; only the Composite's partner API is public-facing. The Master Data public catalogue is the one exception — it may optionally be published on the internet via a dedicated nginx server block with its own rate limit and DNS entry.

## Key claims

- In production, each department and the Exchange usually run on their own clusters (via the Separate Clusters pattern).
- The demo Exchange Consent Manager signing key is public; a replacement Secret (`agrix-cm-signing`) must be created from an organisation-managed `.p12` before installing Commons Services.
- Two Composite pods handle approximately 16 queries per second when downstream services keep pace; sizing guidance is in the Performance and Capacity guide.
- Composite must be configured with min replicas ≥ 2, Pod Disruption Budget on, and autoscaling or a fixed replica count of 2 or more — a demo install runs one pod.
- The internet-facing nginx in front of the Composite is the only per-client-IP rate limiting layer; it also caps request size and closes slow clients before anything reaches the cluster, stopping floods of made-up partner IDs before the Composite looks them up.
- The Composite's edge rate limit (EnvoyFilter via chart) applies to all partners together at the Istio ingress gateway, counted per gateway pod.
- Partner Management's partner API and all Consent Manager partner APIs have no authentication; the charts place them on the internal gateway and they must never be exposed on a public route.
- The Composite's `/composite/v1/internal` and admin console API return `404` on the public partner host regardless of what nginx forwards; `composite.istio.virtualservice.publicAdminApi` must stay off.
- The Master Data public catalogue (`/public/`) is served on a separate hostname (`master-data-public-api.<base domain>`), gated to `GET/HEAD/OPTIONS` only, and rate-limited at the public nginx. CDN with caching is recommended for heavy public use (the API marks responses cacheable for 5 minutes).
- Refusing unknown hosts on the public nginx is essential to prevent requests with arbitrary `Host` headers from reaching private services through the first server block.
- The Audit Manager must be on in every production install.
- Backups of Partner Management and Consent Manager databases are required (they hold partners, keys, policies, and consents).
- Sample data cannot be removed cleanly from an install that loaded it; such an install must be freshly reinstalled for production.

## Terminology introduced

- **Composite** — the single public-facing API hub for partners in the Open Agri Stack; all external partner calls enter through it.
- **Exchange Consent Manager signing key** — the private key used to sign consent tokens; each department trusts tokens signed by the Exchange CM's key.
- **Edge rate limit** — an Istio-level rate limit on the Composite's use-case API (`/composite/v1/use-cases`), counting all partners together, enforced before requests reach a pod via an EnvoyFilter in `istio-system`.
- **Pod Disruption Budget** — Kubernetes mechanism that keeps at least one Composite API pod running during node drains; requires at least 2 replicas.
- **EnvoyFilter** — Kubernetes resource created by the Composite chart to configure the Istio edge rate limit; named `<namespace>-<release>-edge-ratelimit`.
- **Public catalogue** — the anonymous, read-only `/public/` API of the Master Data Service serving datasets marked public by their department.
- **Commons Services** — Exchange-level shared services including the Consent Manager and Master Data service.

## Cross-references

- Farmer Registry, Crop Sown Registry, Agents Registry, Livestock Registry — each has its own production deployment section with registry-specific settings.
- Consent Manager deployment guide — step-by-step procedure for replacing the demo signing key.
- Composite service — rate limiting design, request handling for unrecognised senders, chart settings for hostnames/ingress and scaling.
- Performance and Capacity guide — how to size Composite replicas and downstream services for a target query rate.
- Partner Management — partner onboarding, approval separation, and policy management.
- Master Data Service — public catalogue design and cacheability.
- Audit Manager — required component in every install.
- eSignet — real national ID system replacing the mock identity system in production.
- WireGuard — private networking used to reach internal hosts from internal users.

## Notes for synthesis

- The source assumes a Rancher-based install workflow; some steps (Upgrade release, group names) are Rancher UI-specific rather than generic Helm.
- Signing key ID format (`agrix-cm-2026-01`) implies a rotation policy with time-based key IDs, but the rotation procedure itself is only referenced, not detailed here.
- The edge rate limit count "per gateway pod" is a non-obvious operational detail — doubling gateway pods doubles allowed throughput at this layer independently of Composite replicas.
- The source does not define what constitutes "peak" load for rate limit sizing; that threshold is left to the operator.
