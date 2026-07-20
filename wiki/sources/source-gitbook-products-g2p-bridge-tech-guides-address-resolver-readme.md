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
  - connector
  - mapper
  - async
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 49780b287890ee27f6fa4c38a498ff66a2c3db4d4532f65136714e35a5abf934
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/address-resolver
---
## Origin

GitBook tech guide at `gitbook/products/g2p-bridge/tech-guides/address-resolver/README.md`, describing the design and implementation of the financial address resolver component within the `openg2p-g2p-bridge-mapper-connectors` module.

## Summary

The financial address resolver is a pluggable connector layer inside G2P Bridge responsible for translating beneficiary IDs into financial addresses (FA) that disbursements can be routed to. It defines a single async `MapperInterface.resolve()` method that accepts a list of beneficiary IDs and returns structured resolution results. The reference implementation — `SPARMapper` — delegates to the SPAR Mapper API over HTTP, handling request/response format translation between the bridge's internal schema and the SPAR protocol. The client uses `httpx` in async mode, optionally adds a JWT signature header, and wraps all errors into a `None` return rather than raising exceptions. A `MapperFactory` provides a static factory method so the rest of the bridge retrieves the mapper without depending on a concrete implementation.

## Key claims

- The module is `openg2p-g2p-bridge-mapper-connectors`; the primary implementation is `SPARMapper` in `implementations/spar_mapper.py`.
- `MapperInterface` in `interface/mapper_interface.py` defines one async method: `resolve(resolve_request: ResolveRequest) -> ResolveResponse | None`.
- Input is a list of string beneficiary IDs (`beneficiary_ids`); output per result carries `id`, `fa` (dict, provider-specific structure), `name`, `status`, and `status_reason_code`.
- `SPARMapper` converts the bridge request to SPAR format (per-ID `SingleResolveRequest` objects with a `G2PRequestHeader`), calls `SPARMapperClient.resolve_request()` with `await`, then converts the SPAR response back.
- Transaction IDs and request IDs are generated from the current timestamp (not cryptographically unique).
- `scope` is always `ResolveScope.details` and `locale` is always `"en"` — both hardcoded with no caller-facing parameters.
- The `fa` field is sent as an empty string on the outbound request; SPAR fills it in the response.
- `SPARMapperClient` POSTs to `spar_mapper_url` using `httpx.AsyncClient` with a 30-second timeout and `orjson` serialisation; a new client instance is created per request to avoid Celery fork-worker issues.
- JWT signing is optional, controlled by `spar_mapper_api_sign_enabled` (default `False`); when enabled, the signature is placed in a `Signature` header via a `CryptoHelper` component.
- All exceptions in `SPARMapper` are caught and return `None`; callers cannot distinguish failure modes from the return value alone.
- No retry logic exists inside the mapper; Celery task-level retries are the intended failure-recovery mechanism.
- No caching: every call hits the SPAR Mapper API.
- Configuration uses Pydantic Settings with env-var prefix `g2p_bridge_mapper_connectors_`.
- `MapperFactory.get_mapper()` returns `SPARMapper.get_component()`, decoupling callers from the implementation class.

## Terminology introduced

- **Financial address (FA)** — a provider-specific dict structure identifying a beneficiary's payment account, returned by SPAR in the resolution response.
- **ResolveRequest / ResolveResponse / ResolveResult** — bridge-internal schemas for the mapper interface, defined in `schemas/resolve_schema.py`.
- **SPARMapper** — the SPAR-backed implementation of `MapperInterface`.
- **SPARMapperClient** — async HTTP client wrapping the SPAR Mapper API.
- **MapperFactory** — static factory that returns the configured `MapperInterface` implementation.
- **`spar_mapper_url`** — configuration key for the SPAR Mapper API endpoint; defaults to `http://localhost:8080/mapper/resolve`.
- **`ResolveScope.details`** — the SPAR scope value always requested; requests full financial address details.
- **`G2PRequestHeader`** — SPAR protocol header carrying `sender_app_mnemonic` (`"g2p_bridge"`), `sender_app_url`, `request_id`, and `request_timestamp`.

## Cross-references

- G2P Bridge (the parent platform this module belongs to)
- SPAR (Social Payments Account Registry) — the external service `SPARMapper` calls
- OpenG2P connector extensibility pattern — connectors implement `MapperInterface` and extend the published Bridge Docker image
- Celery — the async task runtime in which mapper calls execute; retries are delegated to Celery task configuration
- `openg2p_spar_models` — external Python package providing SPAR request/response model classes

## Notes for synthesis

- The source is exclusively implementation-level; it documents a single connector (SPAR) rather than the full range of possible mapper backends. The connector pattern implies other implementations can exist, but none are documented here.
- The hardcoded `scope` and `locale` values are flagged by the source itself as limitations — worth noting in the entity page's rationale or state-and-lifecycle sections if this constraint has downstream consequences.
- The `None`-on-error contract makes caller-side error handling coarse; the entity page for G2P Bridge should note this when describing the disbursement pipeline's resilience model.
- The source cross-references `design-specifications/connectors-and-extensibility.md` for the end-to-end connector authoring flow; that page should be ingested to complete the picture of how custom mappers are deployed.
