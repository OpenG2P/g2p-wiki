---
title: OpenG2P FastAPI Common
type: entity
slug: entity-openg2p-fastapi-common
commit_sha: 54c541345e866b884be5525b243bf96527acb150
sources:
  - raw/repos/openg2p-fastapi-common/README.md
related: []
tags:
  - python
  - library
  - fastapi
  - shared-library
  - bootstrap
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-fastapi-common/blob/54c541345e866b884be5525b243bf96527acb150/README.md
input_hash: ff7cc0ada37750397b53bb5fc01440bd50f55e3ed40e9516e6ec022d6df73a40
---
## Purpose

`openg2p-fastapi-common` is the shared Python library that underpins FastAPI-based services across the OpenG2P stack. It provides reusable bootstrap scaffolding for API initialisation, configuration loading, and other cross-cutting concerns so that individual service repos don't re-implement the same plumbing. Any OpenG2P service that exposes an HTTP API over FastAPI is expected to depend on this library rather than carry its own bootstrap logic.

## Public surface

This is a Python library package, not an HTTP service. It exposes an importable Python API (`openg2p_fastapi_common`), not HTTP endpoints. The library is pip-installable and consumed at import time by dependent services.

The scope of the exposed API (application factory, config helpers, middleware, error handlers, etc.) cannot be characterised from the README alone. See the package source under `raw/repos/openg2p-fastapi-common/openg2p-fastapi-common/` for the full module layout.

## Data model

As a library, this package does not own a database schema or define persistent data models. Any data structures it provides are in-process Python types consumed by the services that import it.

## Rationale

The repo exists to prevent each FastAPI service in the OpenG2P stack from carrying its own copy of bootstrapping boilerplate. Centralising API initialisation, config, and shared middleware in one MPL-2.0 library means changes to cross-cutting concerns (auth wiring, logging format, error envelope shape) propagate to all consumers via a version bump rather than N individual patches. Sources are silent on the specific design decisions within the library; this section should be revisited once controller/module files are ingested.

## State and lifecycle

Not applicable — this is a stateless library package. It carries no runtime lifecycle state.

## Dependencies

- **External**: FastAPI (Python web framework) — implied by the library's name and purpose; exact version constraints are in `pyproject.toml` (not yet ingested).
- **Internal**: No runtime dependency on other OpenG2P services. Consumed by OpenG2P FastAPI services as a build-time dependency.

## Cross-layer flows

This library is a shared dependency loaded at startup by other services; it does not appear as a named actor in inter-service flows. No flow pages reference it directly yet — no flow page exists yet.

## Deployment shape

Deployed as a pip package bundled into the Docker images of each consuming service. The library itself has no independent deployment unit, Helm chart, or container. CI runs pre-commit hooks and a test suite on branch `1.1` (GitHub Actions); coverage is tracked via Codecov.

See `raw/repos/openg2p-fastapi-common/` for the full package tree including any Dockerfile or pyproject.toml.

## Where to read deeper

- [`raw/repos/openg2p-fastapi-common/README.md`](https://github.com/OpenG2P/openg2p-fastapi-common/blob/develop/README.md) — top-level overview and package table
- `raw/repos/openg2p-fastapi-common/openg2p-fastapi-common/pyproject.toml` — declared dependencies and version constraints
- `raw/repos/openg2p-fastapi-common/openg2p-fastapi-common/openg2p_fastapi_common/` — package source; the `__init__.py` and submodule layout are the canonical surface definition
