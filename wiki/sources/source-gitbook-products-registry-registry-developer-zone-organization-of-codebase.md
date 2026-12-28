---
title: 'Registry Platform: Organization of Codebase'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-organization-of-codebase
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/organization-of-codebase.md
related: []
tags:
  - registry
  - codebase
  - architecture
  - monorepo
  - helm
  - docker
  - celery
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 930a2eb17ba5a17708e81544231d278ed7bf94a5a715e3895f40412b66ad45f0
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/organization-of-codebase
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/developer-zone/organization-of-codebase.md`, describing the structure of the `registry-platform` repository at https://github.com/OpenG2P/registry-platform.

## Summary

The OpenG2P Registry codebase has been consolidated from multiple split repositories (`openg2p-registry-gen2-*`) into a single monorepo, `registry-platform`. This repository contains the core library, four APIs (Staff, Partner, Beneficiary, Agent), Celery beat/worker runtimes, three UI applications, Docker images, a Helm chart, and a reference extension. Domain-specific registries (e.g., Farmer Registry, NSR) do not fork or copy the platform but instead extend it by providing a domain extension, thin Docker images built FROM the platform images, and a wrapper Helm chart. The platform ships its own runnable reference registry (Individual + Household) for standalone installation and testing.

## Key claims

- All platform code lives in `registry-platform`; the older `openg2p-registry-gen2-*` split repos are deprecated.
- `openg2p-registry-core` is a library packaged into each image; it is not deployed as a standalone service.
- Celery beat must run as exactly one instance (singleton pod); Celery workers can be scaled horizontally.
- The platform publishes its own Docker images and Helm chart (`helm/openg2p-registry`).
- Domain registries extend the platform via a domain extension, thin images, and a wrapper Helm chart — they do not re-assemble platform code.
- The Farmer Registry is described as the most complete and current reference domain registry.
- Six deprecated repositories are explicitly mapped to their replacements in `registry-platform`.
- The platform depends on eleven external shared services: PostgreSQL, Keycloak, S3, Identity & Access Management, Master Data Service, Approval Workflow Engine, Partner Management, Consent Manager, Audit Manager, Notifications, WebSub, and optionally Verifiable Credentials.
- The ID Generator (creates functional IDs) is installed alongside the registry itself, not as a separate external dependency.
- Platform images and Helm chart share the same version; domain registries have their own versions and pin the platform version.

## Terminology introduced

- **registry-platform** — the consolidated monorepo for all OpenG2P Registry platform code (core, APIs, Celery, UI, Helm, Docker).
- **openg2p-registry-core** — the core library containing ORM models, schemas, and business logic; packaged into images but not deployed standalone.
- **domain extension** — the domain-specific addition to the platform (registers, schemas, services, metadata SQL) that a domain registry provides.
- **reference extension** — a minimal extension bundled in `registry-platform` to keep platform images runnable on their own (implements Individual + Household registry).
- **wrapper Helm chart** — a domain registry's Helm chart that depends on `openg2p-registry` at a pinned version and adds registry-specific values.
- **Celery beat** — the periodic task scheduler component, singleton.
- **Celery worker** — horizontally scalable background task workers.

## Cross-references

- Farmer Registry (domain registry, reference implementation)
- Staff Portal (served by `openg2p-registry-staff-api` and `staff-ui`)
- Agent Portal (served by `openg2p-registry-agent-portal-api` and `agent-ui`)
- Beneficiary Portal (served by `openg2p-registry-bene-api`)
- Identity and Access Management (external dependency)
- Master Data Service (external dependency)
- Approval Workflow Engine (external dependency)
- Partner Management (external dependency)
- Consent Manager (external dependency)
- Audit Manager (external dependency)
- Notifications (external dependency)
- WebSub (external dependency)
- Verifiable Credentials (external dependency, optional)
- ID Generator (installed with registry)

## Notes for synthesis

- The consolidation from split repos to monorepo is a significant recent architectural change; any entity page for the registry should reflect `registry-platform` as canonical and mark the `gen2-*` repos as deprecated.
- The extension model (platform + domain extension = registry) is a key architectural pattern worth capturing in a concept page or entity page rationale.
- The Celery beat singleton constraint is a noteworthy deployment consideration for the entity page.
- The document links to sub-pages for Extension, Building a Registry, and Anatomy of an extension — those pages likely contain details worth ingesting separately for the entity page.

## Links in the source

- [github.com/OpenG2P/registry-platform](https://github.com/OpenG2P/registry-platform)
- [registry-platform](https://github.com/openg2p/registry-platform)
- [source, develop branch](https://github.com/OpenG2P/farmer-registry/tree/develop)
