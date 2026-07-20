---
title: 'G2P Bridge: Physical Organization of the Monorepo'
type: source
slug: source-gitbook-products-g2p-bridge-design-specifications-physical-organization
sources:
  - gitbook/products/g2p-bridge/design-specifications/physical-organization.md
related: []
tags:
  - g2p-bridge
  - monorepo
  - source-code-layout
  - ci
  - docker
  - helm
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 7685da390636e167a0ca9d0efa2f417b26b60544469f05451d7f9b42a1771691
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/physical-organization
---
## Origin

GitBook documentation page at `gitbook/products/g2p-bridge/design-specifications/physical-organization.md`, describing the physical source-code layout of the G2P Bridge monorepo on GitLab.

## Summary

The G2P Bridge codebase was consolidated from seven separate repositories into a single monorepo at `gitlab.com/openg2p/g2p-bridge/g2p-bridge`. The repo is divided into five top-level folders: `core/` (production services and shared models), `example-bank/` (a non-production Sponsor Bank simulator), `docker/` (Dockerfiles), `deployment/` (a single consolidated Helm chart covering Bridge and the optional Example Bank), and `test/` (regression and e2e test artefacts). Pluggable connectors were extracted into a separate repo (`g2p-bridge-connectors`) so the platform repo stays standard and adopters can extend it without forking. CI runs on GitLab using a central shared pipeline; Python packages are not published to PyPI — images are built from in-repo source with connectors pulled by git ref at build time.

## Key claims

- What were previously seven separate repositories are now folders within the single `g2p-bridge` monorepo; the redundant `openg2p-g2p-bridge-` prefix was stripped from folder and file names, but Python package names, Docker image names, and Helm `Chart.yaml` names are left unchanged.
- `core/` contains five components: `models` (library), `partner-api`, `bene-portal-api`, `celery-beat-producers` (single replica), and `celery-workers` (horizontally scalable).
- The `celery-beat-producers` and `celery-workers` share a single Docker image; the Helm chart selects the role via configuration.
- `partner-api` is secured via in-process local JWS (partner signature validation), not an external IdP.
- `bene-portal-api` is secured via an access token from an identity provider.
- The `example-bank/` folder is a reference Sponsor Bank simulator for demos only and is not used in production.
- The consolidated Helm chart (`charts/openg2p-bridge`) includes both Bridge and the Example Bank, with the latter toggled via `exampleBank.enabled`.
- Pluggable connectors (bank, mapper, notification, geo, agency, warehouse) were moved to `g2p-bridge-connectors` so the platform repo remains unforked and versioned.
- The Celery image pulls connectors from `g2p-bridge-connectors` by git ref at build time (`G2P_BRIDGE_CONNECTORS_REF`).
- CI runs on GitLab using OpenG2P's central Helm & Docker packaging pipeline; images publish to the project's GitLab Container Registry and the chart to the shared `openg2p/charts` Helm registry.

## Terminology introduced

- **monorepo** — the single `g2p-bridge` GitLab repository consolidating what were seven separate repos.
- **celery-beat-producers** — the single-replica Celery service that emits periodic task beats.
- **celery-workers** — horizontally scalable Celery workers consuming those beats.
- **Example Bank** — a fictitious Sponsor Bank simulator bundled in `example-bank/`; for demos, not production.
- **`G2P_BRIDGE_CONNECTORS_REF`** — build argument controlling which git ref of `g2p-bridge-connectors` is pulled into the Celery image at build time.
- **in-process local JWS** — the partner-api authentication mechanism; JWS signature validation happens within the process, not via an external service.

## Cross-references

- G2P Bridge core platform (`core/` folder — partner-api, bene-portal-api, celery-beat-producers, celery-workers, models)
- `g2p-bridge-connectors` repository (pluggable bank, mapper, notification, geo, agency, warehouse connectors)
- OpenG2P Beneficiary Portal (consumer of `bene-portal-api`)
- PBMS (upstream caller of `partner-api`)
- OpenG2P central Helm & Docker packaging pipeline (shared CI across repos)
- `openg2p/charts` Helm registry
- `openg2p-fastapi-common` and `openg2p-spar-models` (external OpenG2P libraries, overridable as build args)

## Notes for synthesis

- The entity page for G2P Bridge (`entity-g2p-bridge`) should reflect the monorepo structure: five production pods/libraries under `core/`, a single Helm chart with togglable Example Bank, and connectors living in a separate repo.
- The connector separation is architecturally significant: it defines the extension boundary for adopters and should be surfaced in the entity's Rationale or Deployment shape section.
- The single-replica constraint on `celery-beat-producers` is a deployment invariant worth capturing in the entity's Deployment shape section.
- The `partner-api` in-process JWS authentication pattern differs from the IdP-based pattern on `bene-portal-api`; this dual-auth surface is non-obvious and belongs in the entity's Public surface characterisation.
