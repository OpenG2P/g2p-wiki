---
title: OpenG2P FastAPI Common — Version History
type: source
slug: source-gitbook-platform-architecture-openg2p-fastapi-common-versions
sources:
  - gitbook/platform/architecture/openg2p-fastapi-common/versions.md
related:
  - source-gitbook-platform-architecture-openg2p-fastapi-common-readme
tags:
  - fastapi
  - common-framework
  - versioning
  - packages
  - python
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 8214559ec17972fe1bb7e5660aa9658c1c57d1f6f0249a9ce166b94d7805140b
source_urls:
  - https://docs.openg2p.org/platform/architecture/openg2p-fastapi-common/versions
---
## Origin

GitBook page at `gitbook/platform/architecture/openg2p-fastapi-common/versions.md`, documenting the release history of the `openg2p-fastapi-common` repository.

## Summary

The `openg2p-fastapi-common` repository publishes four installable Python packages: `openg2p-fastapi-common`, `openg2p-fastapi-auth`, `openg2p-fastapi-auth-models`, and `openg2p-fastapi-partner-auth`. Services consume them via a git ref, defaulting to the `develop` branch and pinnable to a tag via a `FASTAPI_COMMON_REF` build-arg. The version table is declared the single source of truth for the changelog and should not be duplicated in README.md. The 1.2.0 release was a consolidation point: `openg2p-fastapi-partner-auth` was removed as crypto was centralised into `openg2p-fastapi-common`. As of the in-progress `develop` branch (last modified Sep 2026), the focus is on database connection reliability (PgBouncer/asyncpg compatibility for transaction pooling).

## Key claims

- The framework is distributed as four packages from a single repository: `openg2p-fastapi-common`, `openg2p-fastapi-auth`, `openg2p-fastapi-auth-models`, `openg2p-fastapi-partner-auth`.
- Services pin to a git ref via the `FASTAPI_COMMON_REF` build-arg; default is the `develop` branch.
- Version 1.2.0 removed `openg2p-fastapi-partner-auth` by centralising crypto into `openg2p-fastapi-common`.
- Version 1.2.0 introduced two crypto backends: `partner-mgmt` (fetch keys from Partner Management with in-process caching) and `local` (PyJWT with PKCS#12 keystore and a seeded `partner_keys` table).
- Version 1.2.0 added Novu notification support (factory and implementation in-tree) and enabled `pool_pre_ping` and `pool_recycle` on DB connections by default.
- Version 1.2.1 introduced a shared `async_sessionmaker` (one session factory instead of per-call) and configurable `pool_size`/`max_overflow`.
- The in-progress `develop` branch disables the asyncpg prepared-statement cache when the datasource is `postgresql+asyncpg`, enabling compatibility with PgBouncer transaction pooling.
- Version v1.1.4 introduced the `openg2p-fastapi-auth-models` package with an `AuthInterface` and Keycloak implementations for staff, beneficiary, and agency personas.
- Version v1.1.6 added toggleable security headers middleware on API responses.
- The version table is the single source of truth; README.md duplication is explicitly prohibited by a maintainer note in the source.

## Terminology introduced

- `FASTAPI_COMMON_REF` — build-arg used by consuming services to pin the framework to a specific git ref or tag.
- `partner-mgmt` crypto backend — fetches partner JWS keys from Partner Management service with in-process caching.
- `local` crypto backend — in-process PyJWT signing from a PKCS#12 keystore; verifies against a seeded `partner_keys` table.
- `AuthInterface` — abstraction introduced in v1.1.4 for pluggable Keycloak authentication (staff / beneficiary / agency implementations).
- `pool_pre_ping` / `pool_recycle` — SQLAlchemy connection-pool health settings enabled by default since v1.2.0.

## Cross-references

- OpenG2P FastAPI Common repository (`openg2p-fastapi-common` on GitHub)
- Partner Management service (referenced as key source for `partner-mgmt` crypto backend)
- Keycloak (referenced as the identity provider behind `AuthInterface` implementations)
- Novu (notification service integrated in v1.2.0)
- PgBouncer (transaction pooling compatibility addressed in `develop`)

## Notes for synthesis

- The removal of `openg2p-fastapi-partner-auth` at v1.2.0 is a breaking structural change — any entity page for this framework should reflect that the four-package surface applies only up to v1.1.7; from v1.2.0 onward it is three packages.
- The `develop` branch row carries a live "Last Modified" date updated as work continues, making it a moving target; synthesis passes should not treat its date as stable.
- No deprecation policy or migration guide is mentioned for the partner-auth package removal — a gap worth tracking if consuming services need upgrade guidance.

## Links in the source

- [openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
- [develop](https://github.com/OpenG2P/openg2p-fastapi-common/tree/develop)
- [1.2.1](https://github.com/OpenG2P/openg2p-fastapi-common/tree/1.2.1)
- [1.2.0](https://github.com/OpenG2P/openg2p-fastapi-common/tree/1.2.0)
- [v1.1.7](https://github.com/OpenG2P/openg2p-fastapi-common/tree/v1.1.7)
- [v1.1.6](https://github.com/OpenG2P/openg2p-fastapi-common/tree/v1.1.6)
- [v1.1.5](https://github.com/OpenG2P/openg2p-fastapi-common/tree/v1.1.5)
- [v1.1.4](https://github.com/OpenG2P/openg2p-fastapi-common/tree/v1.1.4)
- [v1.1.3](https://github.com/OpenG2P/openg2p-fastapi-common/tree/v1.1.3)
- [v1.1.2](https://github.com/OpenG2P/openg2p-fastapi-common/tree/v1.1.2)
- [v1.1.1](https://github.com/OpenG2P/openg2p-fastapi-common/tree/v1.1.1)
- [v1.1.0](https://github.com/OpenG2P/openg2p-fastapi-common/tree/v1.1.0)
- [v1.0.0](https://github.com/OpenG2P/openg2p-fastapi-common/tree/v1.0.0)
