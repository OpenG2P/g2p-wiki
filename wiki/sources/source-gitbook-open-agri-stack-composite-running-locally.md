---
title: 'Open Agri Stack Composite: Running Locally'
type: source
slug: source-gitbook-open-agri-stack-composite-running-locally
sources:
  - gitbook/open-agri-stack/composite/running-locally.md
related: []
tags:
  - open-agri-stack
  - composite
  - local-development
  - setup
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9b5d98528b2605213de14210e7c8bcb1b885f6c87a3e59815131b9aa3a59ff3a
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/composite/running-locally
---
## Origin

GitBook page at `gitbook/open-agri-stack/composite/running-locally.md` in the OpenG2P documentation repo.

## Summary

This page describes how to run the Open Agri Stack Composite backend service locally for development and testing. The service lives in [`composite/backend`](https://github.com/openg2p/open-agri-stack/tree/develop/composite/backend), requires Python 3.11+, and depends on `openg2p-fastapi-common` (for crypto and partner key management) and `iam-core` (for staff login). Local startup requires a signing key, a reachable Partner Management (PM) partner API, and a registry URL per use case; without the console (default outside the Helm chart), the service has no database and simply loads use cases on startup. The page also documents how to build the Docker image and the CI trigger rule.

## Key claims

- The Composite backend is at [`composite/backend`](https://github.com/openg2p/open-agri-stack/tree/develop/composite/backend) in the `open-agri-stack` repo and uses Python 3.12 in the image (3.11 minimum to run).
- `openg2p-fastapi-common` from `develop` branch supplies crypto, including `PartnerMgmtKeyStore` for partner keys fetched from Partner Management.
- `iam-core` from the IAM repo `develop` branch provides the console's staff login.
- Tests run with `pytest` and require no network access.
- Signing key is an EC key (prime256v1); configured via `AGRI_COMPOSITE_SIGNING_KEY_PEM_PATH` and `AGRI_COMPOSITE_SIGNING_KID`.
- Registries are configured as a JSON map via `AGRI_COMPOSITE_REGISTRIES`; every registry a use case names must be present or the use case does not load.
- An empty `url` for a registry causes that source to return `error`; the `loan-profile` use case tolerates this for the optional `livestock` source.
- Outside the Helm chart the console is off by default; in this mode there is no database and startup only loads use cases. The chart enables the console, which requires a database, IAM, and Redis.
- Consent mode defaults to `exchange`; set `AGRI_COMPOSITE_CONSENT_EXCHANGE_CM_URL` to a reachable CM partner API, or set `AGRI_COMPOSITE_CONSENT_MODE=passthrough` to bypass the Exchange CM.
- The Composite's JWKS endpoint is `/.well-known/jwks.json`; the public key must be registered in PM as `PARTNER_AGRI_COMPOSITE`.
- The partner must have a policy in PM for the use case being tested (e.g., `loan-profile@1`).
- The Docker image is `openg2p/openg2p-agri-composite-api`; CI builds and publishes it only when files under `composite/` change.
- Full environment settings are documented in the deployment chart settings page.

## Terminology introduced

- **Composite** — the aggregation service that assembles data from multiple agri registries for a use case.
- **use case** — a named query profile (e.g., `loan-profile`) that declares which registries to query and how to combine them.
- `AGRI_COMPOSITE_USE_CASES_DIR` — environment variable pointing to the directory of use-case definitions.
- `AGRI_COMPOSITE_REGISTRIES` — JSON map of registry name to URL, consumed at startup to wire use-case registry sources.
- `AGRI_COMPOSITE_CONSENT_MODE` — controls consent handling; `exchange` (default) or `passthrough`.
- `PartnerMgmtKeyStore` — class in `openg2p_fastapi_common.crypto` that retrieves partner public keys from Partner Management.
- `PARTNER_BANK_A`, `PARTNER_AGRI_COMPOSITE` — expected partner identifiers registered in PM for a local test scenario.

## Cross-references

- Partner Management (PM) — required at runtime for partner key lookup and use-case policy enforcement.
- IAM / `iam-core` — dependency for Composite console staff authentication.
- `openg2p-fastapi-common` — provides crypto and `PartnerMgmtKeyStore`.
- Consent Management (CM) — integrated via the Exchange CM partner API in `exchange` consent mode.
- Open Agri Stack registries — farmer-registry, crop-sown-registry, livestock-registry are referenced as example registry endpoints.
- Composite console — referenced for the console-on configuration requiring database, IAM, and Redis.
- Deployment: Composite chart settings — canonical list of all environment variables.
- Deployment testing page — provides signing helper functions for building signed partner queries.

## Notes for synthesis

- The `loan-profile` use case's tolerance of a missing `livestock` registry (graceful `error` rather than hard failure) is a notable resilience behaviour worth capturing in an entity page for the Composite.
- The distinction between console-off (stateless, no DB) and console-on (requires DB + IAM + Redis) represents two distinct runtime modes; this affects deployment complexity and should be surfaced in any entity or comparison page.
- The requirement that both the partner's and the Composite's public keys be pre-registered in PM, and that a policy exist for the use case, implies a multi-step onboarding flow not fully detailed here — a gap worth tracking.

## Links in the source

- [openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
- [IAM](https://github.com/OpenG2P/iam)
- [composite/docker/agri-composite-api/Dockerfile](https://github.com/openg2p/open-agri-stack/blob/develop/composite/docker/agri-composite-api/Dockerfile)
