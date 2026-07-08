---
title: Registry Connectors — PBMS Developer Guide (README)
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-registry-connectors-readme
sources:
  - gitbook/pbms/developer-zone/tech-guides/registry-connectors/README.md
related:
  - entity-pbms
tags:
  - pbms
  - registry
  - connectors
  - background-tasks
  - integration
  - developer-guide
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: 89f90d624635691b0d20c14a37c7b9c6f0912b2c34d98e2ff1121e18e4865e8f
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/registry-connectors
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-connectors/README.md`, part of the PBMS developer zone tech guides section.

## Summary

This page introduces the Registry Connector pattern in PBMS, centred on the `RegistryInterface` — a standardised contract for integrating external G2P registries into PBMS Background Tasks. The interface abstracts eligibility checks, summary computation, entitlement processing, and beneficiary search so that each registry type is interchangeable from the PBMS core's perspective. Developers implementing a new registry type (e.g., farmer, student, worker) create a custom class against this interface rather than touching core PBMS logic. The source links to a reference implementation for `farmer` and `households` registries in the `openg2p-bg-task-registry-adapters` extension package. Child pages cover key components and an example implementation workflow.

## Key claims

- `RegistryInterface` is the single standardised contract for all G2P registry integrations within PBMS Background Tasks.
- The interface covers four functional areas: eligibility checks, summary computation, entitlement processing, and beneficiary search.
- New registry types (farmer, student, worker, etc.) are integrated by implementing `RegistryInterface` without modifying PBMS core logic — a plugin/extension model.
- Reference implementations exist for `farmer` and `households` registry types in `openg2p-bg-task-registry-adapters` under the PBMS repository.
- The implementation lives in the `extensions/openg2p-bg-task-registry-adapters` sub-package of the PBMS monorepo.

## Terminology introduced

- **RegistryInterface** — the abstract interface defining the contract all registry connectors must implement.
- **Registry Connector** — a concrete implementation of `RegistryInterface` for a specific registry type.
- **PBMS Background Tasks** — the async/batch processing layer of PBMS that consumes registry connectors.
- **openg2p-bg-task-registry-adapters** — the PBMS extension package housing `RegistryInterface` and its reference implementations.

## Cross-references

- PBMS (Payments and Benefits Management System) — the parent system consuming these connectors.
- Social Registry / G2P Registries — the external systems being integrated via the connector interface.
- PBMS Background Tasks — the internal component that depends on `RegistryInterface`.

## Notes for synthesis

- The source is an overview/landing page only; substantive detail is deferred to child pages (`key-components.md` and `example-implementation-workflow.md`), which should be ingested separately.
- The link to "Interface Code" points to a GitBook user profile URL rather than a code path, which appears to be a broken or placeholder reference — the actual interface location is inferred to be `extensions/openg2p-bg-task-registry-adapters` in the PBMS repo.
- Confidence is medium because this page is introductory and the child pages carry the implementable detail.
