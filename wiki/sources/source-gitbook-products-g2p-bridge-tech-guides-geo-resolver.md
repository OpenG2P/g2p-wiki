---
title: G2P Bridge Geo Resolver — Design & Implementation
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-geo-resolver
sources:
  - gitbook/products/g2p-bridge/tech-guides/geo-resolver.md
related: []
tags:
  - g2p-bridge
  - geo-resolver
  - connector
  - disbursement
  - farmer-registry
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 6d136efdb4c15d9148bff8430113ae18bcf6331e2e6f908208c8603f148a40ab
source_urls:
  - 'https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/geo-resolver'
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/tech-guides/geo-resolver.md`, part of the G2P Bridge tech guides series covering connector implementation details.

## Summary

This document describes the design and implementation of the `openg2p-g2p-bridge-geo-resolver` module, which resolves geographic zones for beneficiaries in a disbursement batch. It defines a `GeoResolver` interface (in `geo_resolver_interface.py`) that takes a list of disbursement/beneficiary ID pairs and returns them enriched with large and small administrative zone IDs and mnemonics. The reference implementation (`FarmerGeoResolverImpl`) performs a single batch lookup against the `G2PFarmerRegistry` database table, builds an in-memory dict for O(1) per-beneficiary mapping, and silently omits beneficiaries not found in the registry. A `GeoResolutionFactory` wraps the implementation under a factory pattern consistent with other Bridge connectors. The module is invoked from Celery worker tasks and its output is used for agency allocation, warehouse allocation, and reporting.

## Key claims

- The module name is `openg2p-g2p-bridge-geo-resolver`, located at `/openg2p-g2p-bridge-geo-resolver/`.
- The `GeoResolver` interface defines a single method `resolve_geo(batch_beneficiary_list)` that is a subclass of `BaseService`.
- The reference implementation `FarmerGeoResolverImpl` queries `G2PFarmerRegistry` using a single `IN` clause (no N+1 queries) to fetch all matching beneficiaries in one round-trip.
- Geographic zones are represented at two granularities: large (state/province via `large_area_id` / `large_area_code`) and small (district/block via `small_area_id` / `small_area_code`).
- Beneficiaries absent from the registry are silently skipped; the caller receives a partial result list and must detect missing entries itself.
- Result order is not guaranteed to match input order.
- No caching is implemented; the database is queried on every invocation.
- The factory class `GeoResolutionFactory` exposes a static `get_geo_resolver()` method returning the active implementation.
- The module uses `db_engine_registry` as its database engine (registry database, not the Bridge operational database).
- Typical integration is via a Celery task that calls `GeoResolverFactory.get_geo_resolver()` then `resolver.resolve_geo(batch)`.

## Terminology introduced

- **GeoResolver** — the abstract interface all geographic-resolution connectors must implement.
- **FarmerGeoResolverImpl** — the shipped reference implementation that resolves zones via the farmer/beneficiary registry.
- **administrative_zone_id_large / administrative_zone_mnemonic_large** — state- or province-level zone identifier and human-readable code.
- **administrative_zone_id_small / administrative_zone_mnemonic_small** — district- or block-level zone identifier and human-readable code.
- **GeoResolutionFactory** — factory class that returns the active `GeoResolver` implementation via `get_geo_resolver()`.
- **db_engine_registry** — the SQLAlchemy engine pointing at the farmer/beneficiary registry database, distinct from the Bridge operational store.

## Cross-references

- G2P Bridge connector extensibility model (the geo resolver is one of the connector types described in the connectors-and-extensibility design spec).
- Farmer Registry (`G2PFarmerRegistry` table) — the upstream data source the reference implementation depends on.
- Celery worker tasks within G2P Bridge — the caller context for `resolve_geo`.
- Agency allocation and warehouse allocation logic — downstream consumers of the resolved zone data.

## Notes for synthesis

- The document explicitly notes this is a *connector* — entity synthesis for G2P Bridge should categorise geo resolution alongside other pluggable connectors (e.g., bank connectors) rather than as core Bridge logic.
- The silent-skip behaviour (missing beneficiaries omitted without error) is a non-obvious contract that entity and flow pages should call out explicitly; callers must check result length against input length.
- No caching and no de-duplication are explicitly listed as limitations — relevant if performance characteristics of the Bridge worker are being documented.
- The reference implementation is farmer-registry-specific; deployments without a farmer registry must provide their own implementation, which should be noted on the entity page.
