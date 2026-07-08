---
title: OpenG2P FastAPI Common — Version History
type: source
slug: source-gitbook-platform-architecture-openg2p-fastapi-common-versions
sources:
  - gitbook/platform/architecture/openg2p-fastapi-common/versions.md
related:
  - entity-partner-management
tags:
  - fastapi
  - versioning
  - packages
  - platform
  - auth
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 82724f6f0e47b1862faffb58e8f6a162cb5194628dfe2c49c85034da64a8283e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/architecture/openg2p-fastapi-common/versions
---
## Origin

GitBook page at `gitbook/platform/architecture/openg2p-fastapi-common/versions.md`, documenting the version history of the OpenG2P FastAPI Common framework packages.

## Summary

The `openg2p-fastapi-common` repository publishes four Python packages used as a shared framework across OpenG2P services: `openg2p-fastapi-common`, `openg2p-fastapi-auth`, `openg2p-fastapi-auth-models`, and `openg2p-fastapi-partner-auth`. Services install these packages from a git ref, defaulting to the `develop` branch and pinnable to a tagged release via a `FASTAPI_COMMON_REF` build argument. As of July 2026, only the `develop` branch exists as an active version; no tagged releases have been cut yet. The current `develop` state includes a `partner-mgmt` crypto backend that verifies partner signatures by fetching keys from Partner Management with in-process caching (soft/hard TTL, negative cache, unknown-kid refresh, single-flight).

## Key claims

- The framework is published as four packages from a single repository: `openg2p-fastapi-common`, `openg2p-fastapi-auth`, `openg2p-fastapi-auth-models`, `openg2p-fastapi-partner-auth`.
- Services install packages via a `FASTAPI_COMMON_REF` build argument that defaults to the `develop` git branch but can be pinned to a tag.
- As of 03-Jul-2026, no tagged releases have been cut; only the `develop` branch is listed in the version table.
- The `develop` branch includes a `partner-mgmt` crypto backend for partner signature verification.
- The `partner-mgmt` crypto backend fetches verification keys from Partner Management with in-process caching featuring soft/hard TTL, negative caching, unknown-kid refresh, and single-flight behaviour.

## Terminology introduced

- `FASTAPI_COMMON_REF` — build argument used by services to select which git ref of the framework packages to install.
- `partner-mgmt` crypto backend — a signature-verification component that resolves public keys from the Partner Management service, with multi-layered in-process caching.
- soft/hard TTL — two-tier cache expiry strategy (soft = serve stale while refreshing in background; hard = block and force refresh).
- single-flight — cache pattern that collapses concurrent requests for the same missing key into a single upstream fetch.
- unknown-kid refresh — cache behaviour that triggers an upstream key fetch when an unrecognised key ID is presented.

## Cross-references

- OpenG2P FastAPI Common repository (`openg2p-fastapi-common` on GitHub)
- Partner Management service (as the upstream key source for the `partner-mgmt` crypto backend)
- OpenG2P service build pipeline (consumes `FASTAPI_COMMON_REF` build argument)

## Notes for synthesis

- The version table is intentionally sparse — only `develop` is listed and no tagged releases exist yet. Entity and concept pages relying on this framework should note that versioning is effectively untagged as of July 2026.
- The `partner-mgmt` crypto backend's caching design (soft/hard TTL, negative cache, unknown-kid refresh, single-flight) is worth capturing in any entity page covering partner authentication or the FastAPI Common framework, as these are non-obvious design decisions not derivable from the code surface alone.
- When tagged releases are cut, this source page should be updated; the entity page for the framework should reflect the shift from branch-pinned to tag-pinned versioning.
