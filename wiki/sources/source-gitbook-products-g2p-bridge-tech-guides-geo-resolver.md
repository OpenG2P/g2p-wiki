---
title: G2P Bridge Geo Resolver — Design & Implementation
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-geo-resolver
sources:
  - gitbook/products/g2p-bridge/tech-guides/geo-resolver.md
related:
  - entity-farmer-registry
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - geo-resolver
  - disbursement
  - beneficiary
  - registry
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: bf761d36635d9f7039a2de5ab44031dc222f937f5e85a89cab467958533deec7
source_urls:
  - 'https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/geo-resolver'
---
## Origin

GitBook tech guide at `gitbook/products/g2p-bridge/tech-guides/geo-resolver.md`, part of the G2P Bridge product documentation.

## Summary

The Geo Resolver is a pluggable module (`openg2p-g2p-bridge-geo-resolver`) within G2P Bridge that resolves geographic administrative zones for a batch of beneficiaries at disbursement time. The reference implementation (`FarmerGeoResolverImpl`) queries a farmer registry database in a single batched SQL query, maps each beneficiary ID to a large (state/province) and small (district/block) zone, and returns partial results silently dropping any beneficiaries not found in the registry. The module follows a factory pattern (`GeoResolutionFactory`) to allow alternate implementations to be substituted. It is designed for Celery worker integration and prioritises batch efficiency over completeness guarantees.

## Key claims

- Module name is `openg2p-g2p-bridge-geo-resolver`; primary implementation class is `FarmerGeoResolverImpl`.
- The interface (`GeoResolver.resolve_geo`) accepts a list of `{disbursement_id, beneficiary_id}` dicts and returns a list enriched with `administrative_zone_id_large`, `administrative_zone_mnemonic_large`, `administrative_zone_id_small`, and `administrative_zone_mnemonic_small`.
- All beneficiary lookups are done in a single SQL query using an `IN` clause against the `G2PFarmerRegistry` table — no N+1 queries.
- Results may be smaller than the input list; beneficiaries absent from the farmer registry are silently skipped rather than raising an exception.
- Result order is not guaranteed to match input order.
- A factory class (`GeoResolutionFactory.get_geo_resolver()`) returns the active implementation, enabling substitution of non-farmer resolver strategies.
- The implementation reads from a dedicated registry database (`db_engine_registry`), not the main disbursement store.
- No caching layer exists; the database is queried on every call even for repeat beneficiary IDs.
- No geographic-zone validation is performed — the resolver trusts registry data as-is.
- Intended downstream uses of resolved zones: agency allocation, warehouse allocation, reporting.

## Terminology introduced

- **administrative_zone_id_large / administrative_zone_mnemonic_large** — state or province level geographic identifier and human-readable code.
- **administrative_zone_id_small / administrative_zone_mnemonic_small** — district or block level geographic identifier and code.
- **GeoResolver** — the abstract base interface all geo-resolution implementations must satisfy.
- **FarmerGeoResolverImpl** — the reference implementation backed by the `G2PFarmerRegistry` table.
- **GeoResolutionFactory** — factory that returns the configured `GeoResolver` implementation at runtime.
- **G2PFarmerRegistry** — the database model holding beneficiary-to-geographic-zone mappings, keyed by `link_registry_id`.

## Cross-references

- G2P Bridge (the parent product this module belongs to)
- Farmer Registry (source of geographic zone data)
- Celery worker tasks (consumer of geo resolution output)
- Agency allocation and warehouse allocation subsystems (downstream consumers of resolved zones)

## Notes for synthesis

- The silent-skip behaviour (partial results without error) is a deliberate design choice but places the burden of handling missing beneficiaries on the caller — entity and flow pages should flag this contract clearly.
- No alternate `GeoResolver` implementations are documented beyond `FarmerGeoResolverImpl`; the factory pattern implies extensibility but no other implementations are mentioned in this source.
- The absence of caching is explicitly noted as a limitation; a future synthesis pass should check whether a caching layer has been added in the codebase.
- The source does not describe how geographic zones feed into the actual payment/disbursement routing — that cross-layer flow is not covered here and should be tracked as a research gap if not covered by other sources.
