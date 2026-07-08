---
title: 'G2P Bridge: Financial Address Resolver (Tech Guide)'
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-address-resolver-readme
sources:
  - gitbook/products/g2p-bridge/tech-guides/address-resolver/README.md
related:
  - entity-g2p-bridge
  - entity-spar
tags:
  - g2p-bridge
  - spar
  - financial-address
  - mapper
  - async
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 5065693a984ccf7d8a50ac14680dd1af53a43f812e6eb805e19be0f44d92e3be
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/address-resolver
---
## Origin

GitBook tech guide at `gitbook/products/g2p-bridge/tech-guides/address-resolver/README.md`, covering design and implementation of the financial address resolver module within the G2P Bridge.

## Summary

The `openg2p-g2p-bridge-mapper-connectors` module provides a pluggable financial address resolution layer for G2P Bridge. It defines a `MapperInterface` with a single async `resolve()` method, and ships a reference implementation (`SPARMapper`) that translates bridge-format requests into the SPAR Mapper API format, sends them via an async HTTP client (`SPARMapperClient` using `httpx`), and maps the SPAR response back to bridge-format `ResolveResponse` objects. Configuration is via Pydantic Settings using the `g2p_bridge_mapper_connectors_` environment variable prefix. The mapper swallows all exceptions and returns `None` on failure, leaving retry logic to Celery task infrastructure. A `MapperFactory` provides a static factory method for obtaining the configured mapper implementation.

## Key claims

- The module is `openg2p-g2p-bridge-mapper-connectors`; primary implementation class is `SPARMapper` located in `implementations/spar_mapper.py`.
- The `MapperInterface.resolve()` method signature takes a `ResolveRequest` (list of `beneficiary_ids: List[str]`) and returns `ResolveResponse | None`.
- All beneficiary IDs in one call are resolved in a single POST to the SPAR Mapper endpoint — no per-ID batching.
- `SPARMapper` translates to SPAR format (adds `G2PRequestHeader`, wraps each ID as `SingleResolveRequest` with scope fixed to `ResolveScope.details` and locale fixed to `"en"`) and translates the response back, extracting `id`, `fa` (dict), `name` (from `account_provider_info`), `status`, and `status_reason_code`.
- Transaction and request IDs are generated from the current timestamp (not cryptographically unique).
- `SPARMapperClient` uses `httpx.AsyncClient` with a 30-second timeout; creates a new client per request to avoid Celery fork-worker issues.
- JWT signing of requests is optional, controlled by `spar_mapper_api_sign_enabled` (default `False`); when enabled, a `Signature` header is added via a named `CryptoHelper` component.
- On any exception, `SPARMapper.resolve()` logs the full stack trace and returns `None`; callers cannot distinguish failure modes from the return value alone.
- Scope and locale are hardcoded; no retry logic exists in the mapper itself.
- FA structure in the response varies by provider and is passed through without validation or transformation.

## Terminology introduced

- **Financial address (FA)** — a dict structure returned by SPAR that identifies a beneficiary's payment destination; format varies by provider.
- **SPARMapper** — the concrete `MapperInterface` implementation that speaks to the SPAR Mapper API.
- **SPARMapperClient** — the async HTTP client wrapping the SPAR Mapper REST endpoint.
- **MapperFactory** — static factory (`get_mapper()`) that returns the active `MapperInterface` implementation.
- **ResolveScope.details** — the SPAR enum value always used for resolution requests in this implementation.
- **G2PRequestHeader** — SPAR request envelope header carrying `sender_app_mnemonic`, `sender_app_url`, `request_id`, and `request_timestamp`.
- **account_provider_info** — SPAR response field containing provider/bank name, optionally present per result.

## Cross-references

- G2P Bridge (the parent product this module belongs to)
- SPAR Mapper (the external service this module calls; part of the OpenG2P SPAR ecosystem)
- Celery (used for async task execution in the broader Bridge; retry logic delegated here)
- `openg2p_spar_models` (Python package supplying SPAR request/response data models)
- CryptoHelper (component used for optional JWT signing; configured by name)

## Notes for synthesis

- The source is a pure implementation tech guide with no architectural rationale for why SPAR was chosen or why scope/locale are hardcoded — entity page should flag these as gaps.
- The "returns None on any error" design is a deliberate choice (per the source) to delegate retries to Celery, but the source does not discuss what the Celery task does on `None` — worth tracking as an open question.
- No caching is mentioned; every disbursement cycle hits the SPAR API regardless of whether the same beneficiary was resolved recently — a potential performance consideration worth surfacing in the entity page.
- The FA dict structure is explicitly noted as provider-varying with no validation; downstream code consuming `result.fa` must handle structural variability.
