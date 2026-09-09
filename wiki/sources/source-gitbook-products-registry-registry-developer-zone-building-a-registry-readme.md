---
title: Building a Registry — Developer Zone README
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/README.md
related: []
tags:
  - registry
  - developer
  - extension
  - implementation
  - helm
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 8df44f0124e0e755a7bb0d1c6d766487747f6c1f972bcc4bced0f8c0971dc3f0
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/README.md`, the top-level index for the Registry Platform implementer path.

## Summary

This page is the entry point for developers implementing a new registry on the OpenG2P Registry Platform, describing the end-to-end path from an empty repository to a production deployment. It structures the journey into three sequential phases — Build (model domain, write extension, publish images and chart), Sandbox (install with demo data and validate), and Production (install empty with real country pack) — each owned by different actors and carrying different risk profiles. The core principle is extension over forking: the platform publishes runnable images and a Helm chart, and a registry adds only its domain layer on top, inheriting IAM, audit, security contexts, CI, and the sanity harness from the base. The page enumerates prerequisites (domain model on paper, GitLab project, OpenG2P environment with commons-services, country pack), lists which conventions are inherited versus which the implementer must uphold, and points to reference material and three worked examples.

## Key claims

- A registry implementation follows three ordered phases: Build (pure development, no cluster needed until end), Sandbox (demo install and validation), Production (empty install with real data).
- The platform model is extension, not fork: implementers do not copy platform code, templates, or CI; everything is added as a domain layer on top of published platform images and chart.
- All OpenG2P services must follow the "Creating a New Platform Service" standards covering naming, IAM separation, Keycloak clients and roles, AWE, audit, one Helm chart, versioning/CI, `questions.yaml`, Rancher catalogue, sanity tests, uninstall script, and GitBook docs.
- A registry inherits: backend on `openg2p-fastapi-common`, Keycloak clients and roles, partner keys and caching, audit integration, non-root images, restricted `securityContext`, CPU-only HPA, CronJobs, the central CI pipeline, generated `questions.yaml`, sanity harness, idempotent migrations.
- Implementer obligations not covered by inheritance: naming discipline (derived from one slug across repo, Python package, images, chart, DB, Keycloak clients), roles-to-permissions catalog registered into IAM, pin discipline (`RP_VERSION` and chart dependency move together), field-specific tests with e2e off in production, idempotent seed SQL in `meta_data/`, a clean uninstall script, and docs in GitBook (not repo READMEs).
- A registry with a single register (no group/household register) is a normal, fully supported shape.
- Three worked examples exist: Farmer Registry (two registers: Farmer + Household with sub-registers), National Social Registry (two registers: Individual + Household with socio-economic sub-registers), and Disability Registry (one register: PersonWithDisability with eight sub-registers, built to SPDCI Disability Registry data objects).
- The "nuance checklist" in the platform service creation guide flags commonly missed items: AWE opt-in, fail-closed partner-key fetch, `TEST_`-tagged data, prod-safe-off e2e.

## Terminology introduced

- **Extension** — the implementation model where a registry adds only its domain layer on top of published platform images and chart, without copying platform code.
- **Country pack** — a bundle that determines the geography and code lists a registry carries; a sample country pack is available as an alternative.
- **RP_VERSION** — the pin variable that ties the registry's Helm chart dependency to a specific Registry Platform release; must move in lockstep with the chart dependency.
- **`meta_data/`** — the directory holding seed SQL that must be idempotent because it re-runs on every upgrade.
- **`questions.yaml`** — generated Helm values configuration file; part of the Rancher catalogue integration.
- **AWE** — an opt-in platform feature (Audit/Workflow/Events or similar) that a registry must explicitly enable; referenced as a common omission.
- **Commons-services** — a shared OpenG2P environment layer required from Phase 2 onward.

## Cross-references

- OpenG2P Registry Platform (publisher of base images and Helm chart)
- Creating a New Platform Service (standards document under platform/platform-services)
- Farmer Registry (`github.com/OpenG2P/farmer-registry`)
- National Social Registry (`github.com/OpenG2P/national-social-registry`)
- Disability Registry (`github.com/OpenG2P/disability-registry`)
- SPDCI Disability Registry data objects (referenced as the standard the Disability Registry is built to)
- Anatomy of an Extension (reference page under building-a-registry/)
- Contracts that Fail Silently (reference page under building-a-registry/)
- Registry Concepts (vocabulary: register, section, tab, change request)
- Deployment and Extension (explains platform packaging and why extension works as it does)
- Keycloak (IdP for IAM; clients and roles inherited by extension)
- Rancher (catalogue integration via `questions.yaml`)

## Notes for synthesis

- The three-phase structure (Build → Sandbox → Production) is a strong organisational pattern that should be surfaced in any entity or playbook page about registry implementation.
- The inherited-vs-yours table is high-value for a playbook discovery-items section — it tells implementers exactly where their attention must go.
- The disability registry example (single register, no household) is explicitly called out to counter the false impression that two registers are mandatory; this is a nuance worth capturing in a concept or entity page.
- This README is an index page; the detailed procedural content lives in linked child pages (`build-your-registry.md`, `run-in-a-sandbox.md`, `go-to-production.md`, `anatomy-of-an-extension.md`, `contracts-that-fail-silently.md`). Source pages for those children will carry the implementation detail; this page carries the structure and principles.
- The "nuance checklist" mentioned (AWE opt-in, fail-closed partner-key fetch, `TEST_`-tagged data, prod-safe-off e2e) is not reproduced here — it lives in the platform service creation guide. Worth ingesting that page to capture the checklist authoritatively.
