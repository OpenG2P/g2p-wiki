---
title: "Social Registry: Performance and Scale Testing"
type: source
slug: source-gitbook-performance-and-scale-1
sources: [gitbook/products/registry/registry/social-registry/developer-zone/performance-and-scale-1.md]
related: []
tags: [social-registry, performance, postgresql, scale, indexing]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/developer-zone/performance-and-scale-1.md`, part of the Social Registry developer zone documentation.

## Summary

This source documents performance testing results for the OpenG2P Social Registry at 50 million records (40 million individuals, 10 million groups) stored in the `res_partner` table. It covers UI search performance, unique ID lookup behaviour, parallel PostgreSQL query benchmarks, database storage characteristics, and four concrete recommendations for production-scale deployments. The key finding is that trigram indexes (via the `pg_trgm` PostgreSQL extension) reduce substring search time from minutes to under two seconds. Unique ID lookups via Odoo's ORM are suboptimal because the generated SQL uses nested subqueries that bypass indexes on the `g2p_reg_id.value` column.

## Key claims

- The `res_partner` table was tested with 50 million records: 40 million individuals and 10 million groups.
- The default `complete_name` index supports exact-match searches but not substring (LIKE `%value%`) searches.
- Adding a trigram index using the `pg_trgm` extension reduces both `LIKE '%CARL%'` and `LIKE 'CARL%'` query times to approximately one to two seconds in the UI.
- An index on `res_partner.email` yields similar performance improvements to the `complete_name` trigram index.
- An index on `g2p_reg_id.value` exists, but Odoo's ORM generates nested subqueries for unique ID lookups that do not utilise this index.
- With 20 parallel threads, a LIKE query on a non-indexed column took 3 minutes 39 seconds; the same query on an indexed column took 1.7 seconds.
- With 100 parallel threads, a LIKE query on a non-indexed column took 5.7 seconds; on an indexed column, 2.4 seconds.
- ID generation and de-duplication modules should use a Celery background worker framework.
- For large data migrations, OpenSearch should be populated directly via bulk insertion; Debezium is recommended only for incremental production flows.

## Terminology introduced

- `res_partner` — the main PostgreSQL table in the Social Registry that stores both individual and group registrant records.
- `g2p_reg_id` — child table storing registrant ID values (e.g., Aadhaar numbers), linked to `res_partner` via `partner_id`.
- `g2p_id_type` — lookup table for ID type definitions (e.g., AADHAAR).
- trigram index — a PostgreSQL index built with the `pg_trgm` extension that enables efficient substring text searches.
- `complete_name` — a denormalised text column on `res_partner` used as the primary search field.

## Cross-references

- Social Registry (the OpenG2P module under test)
- PostgreSQL with `pg_trgm` extension
- Odoo ORM (generates suboptimal nested queries for child-table lookups)
- OpenSearch (recommended target for bulk migration indexing)
- Debezium (recommended for incremental CDC in production)
- Celery (recommended background worker framework for ID generation and de-duplication)

## Notes for synthesis

- The source includes screenshots of CPU utilisation graphs that are not reproducible as text; the timing figures from their captions are captured in Key claims above.
- The recommendation to move unique ID columns (e.g., `aadhaar_id`) into `res_partner` directly would represent a schema change from the current child-table design — entity pages covering the Social Registry data model should flag this as an open architectural decision.
- No hardware specification is given for the test environment, which limits comparability of the timing figures.
