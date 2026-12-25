---
title: 'Open Agri Stack: Composite Chart Settings'
type: source
slug: source-gitbook-open-agri-stack-deployment-composite-chart-settings
sources:
  - gitbook/open-agri-stack/deployment/composite-chart-settings.md
related: []
tags:
  - open-agri-stack
  - helm
  - deployment
  - composite
  - configuration
  - consent
  - rate-limiting
  - signing-key
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 741112b351b6c3bacb36675566a897dac6ea953efabde5cd186a88626a720029
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/deployment/exchange/composite-chart-settings
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/composite-chart-settings.md`, the Helm values reference for the `openg2p-agri-composite` chart in the Open Agri Stack.

## Summary

This document is the complete configuration reference for the `openg2p-agri-composite` Helm chart, which deploys the Composite API and its optional staff console. It covers every chart value group — hostnames, consent mode, registry endpoints, use-case loading, signing key, console setup, CORS, autoscaling, rate limiting, audit, and all environment variables — with defaults, Rancher form labels, and "values only" callouts for settings not surfaced in the UI. The Composite mediates DCI sync-search calls to multiple agricultural registries on behalf of partners, applying consent validation on every request; two consent modes are supported, `exchange` (default, where the Exchange CM resolves consent) and `passthrough` (where the partner's raw consent is forwarded unchanged). Security-sensitive paths — the internal consent-template API and the console's admin API — are blocked on the public host by both an Istio VirtualService `directResponse` and a backend guard. The chart bootstraps its own database, Keycloak client, and IAM application during install, and signs all outbound and inbound calls with an EC P-256 key it can generate and self-manage.

## Key claims

- The Composite's internal API (`/composite/v1/internal/...`) is blocked on the public hostname by two independent guards: an Istio VirtualService `directResponse` (returning `404`) and a backend check for the `x-forwarded-host` header; it is reachable only via the in-cluster Service address.
- The console's admin API (`/composite/v1/admin/...`) is similarly blocked on the Composite's public host; it is set public only with `composite.istio.virtualservice.publicAdminApi: true`, and still requires a staff token.
- In `exchange` consent mode (the default), if the Exchange CM is unreachable the request fails closed with `503`; there is no open-fail fallback.
- In `passthrough` mode the partner's consent token is forwarded unchanged to each registry, requiring every registry's Partner Management to have a scope policy for every partner; this mode is intended only for single-namespace installs where all registries share the Composite's commons.
- Partner policy cache has a soft TTL of 60 seconds and a last-known-good hard TTL of 6 hours; a revoked partner grant can continue to be served for up to the hard TTL while PM is unreachable.
- Partner key lookups for senders not recently seen are throttled to 5/s with a burst of 20 per worker; beyond this the request is refused `429 sender_lookup_throttled`.
- The circuit breaker per registry trips after 5 consecutive failures and keeps the source `unavailable` for 30 seconds before attempting one probe call; it is counted per worker, not across the deployment.
- The call log in the console database records request ID, use case, partner, statuses, timings, and the consent ID used — never the subject, consent content, or any registry data.
- Audit events posted to the Audit Manager carry no data and no subject identifiers; they are linked to the request only by request ID.
- The chart generates an EC P-256 signing key on first install, persists it in a Secret kept on uninstall, and serves the corresponding public key at `/.well-known/jwks.json` for each registry's Partner Management to fetch.
- Edge rate limiting creates an EnvoyFilter in `istio-system` and is counted per gateway pod, not per deployment; two gateway pods allow up to twice the configured request rate.
- With Redis-backed per-partner rate limiting, if Redis is unreachable each worker counts independently and partner calls are never refused — availability is preferred over exact enforcement.
- Use cases are loaded from a mounted ConfigMap; with `composite.existingUseCasesConfigMap` live pods pick up changes without restart within the reload interval (default 30 seconds).
- After install and upgrade a sanity-check hook pings the API and lists published use cases; a failure fails the Helm release by default.

## Terminology introduced

- `openg2p-agri-composite` — the Helm chart name for the Composite service in the Open Agri Stack.
- `exchange` consent mode — the Composite fetches or validates partner consent through the Exchange CM; the Exchange CM returns one consent token per registry.
- `passthrough` consent mode — the partner's raw consent token is forwarded unchanged to each registry; suited only to same-namespace single installs.
- `loan-profile` — the default use case bundled with the chart.
- `AGRI_COMPOSITE_` — the environment variable prefix for all Composite runtime configuration.
- Edge rate limit — a per-gateway-pod token bucket enforced by an Istio EnvoyFilter at the ingress, covering all partners on the use-case route.
- Partner key cache / partner policy cache — in-memory per-worker caches with soft TTL, hard TTL (last-known-good during PM outage), and negative-TTL (cache of "unknown" / "no grant").
- `sender_lookup_throttled` — the 429 error code returned when unknown-sender key lookup rate is exceeded.
- Circuit breaker — per-worker, per-registry failure counter that makes a registry source `unavailable` without a network call during the open period.
- Call log — the console's database table recording per-request metadata, never subject or consent content.
- `composite.existingUseCasesConfigMap` — a values flag to point use-case loading at an externally managed ConfigMap, enabling GitOps-style use-case management with live reload.
- `composite.istio.virtualservice.publicAdminApi` — opt-in flag to expose the admin API on the Composite's public host for external staff tools.

## Cross-references

- Exchange Consent Manager (Exchange CM) — the CM partner API (`commons-services-cm-partner-api`) that the Composite calls in `exchange` mode to resolve consent tokens per registry.
- Partner Management (`commons-services-pm-partner-api`) — holds partner keys and use-case policies; the Composite fetches them on demand with caching.
- Audit Manager (`commons-services-auditmanager`) — receives CloudEvents from the Composite after each request and each registry call.
- Farmer Registry, Crop Sown Registry, Livestock Registry — the three agricultural data registries the Composite federates; their DCI sync-search URLs are configured as chart values.
- Istio — the service mesh providing VirtualService routing, EnvoyFilter-based edge rate limiting, and the `internal` ingress gateway.
- Keycloak — IAM provider; the chart creates a client in the `staff` realm with roles `AGRI_COMPOSITE_ADMIN` and `AGRI_COMPOSITE_VIEWER`.
- Redis — used for console IAM session storage and cross-pod per-partner rate limiting.
- PostgreSQL (commons PostgreSQL) — database for the console's call log and admin data; the chart creates the database, user, and schema during install.
- DCI sync search — the protocol used for all registry calls; each registry exposes a DCI-compliant search endpoint.
- Open Agri Stack composite architecture — the design document covering the Composite-as-partner pattern and consent token flow.

## Notes for synthesis

- The 6-hour last-known-good partner policy cache (`PARTNER_POLICY_HARD_TTL_SECONDS`) means a revoked partner grant can remain active during a PM outage. The document notes this explicitly as a known trade-off. Any entity or concept page on consent enforcement should flag this window.
- The document conflates two distinct security surfaces — the internal consent-template API (read by the Exchange CM) and the admin API (read by the console's server) — and applies the same two-guard pattern to both; synthesis of a security or architecture entity should distinguish these surfaces and their different callers.
- Edge rate limiting is per gateway pod, not per deployment. With multiple gateway pods the effective rate is higher than the configured limit. The document notes this but does not recommend a mitigation.
- The chart creates IAM application registrations via a Job (`console.iamRegister.runAsHook: false` is recommended for umbrella charts/helmfiles). This bootstrap behaviour has implications for Helm upgrade ordering in multi-chart deployments — worth flagging in any playbook for Agri Stack deployment.
- The `passthrough` mode description is minimal and the document marks it as single-namespace only; there is no elaboration of its failure modes or the Partner Management scope policy requirements. Any concept page on consent modes should mark this as sparse.

## Links in the source

- [composite/charts/openg2p-agri-composite](https://github.com/openg2p/open-agri-stack/tree/develop/composite/charts/openg2p-agri-composite)
- [values](https://github.com/openg2p/open-agri-stack/blob/develop/composite/charts/openg2p-agri-composite/values.yaml)
- [Rancher questions](https://github.com/openg2p/open-agri-stack/blob/develop/composite/charts/openg2p-agri-composite/questions.yaml)
