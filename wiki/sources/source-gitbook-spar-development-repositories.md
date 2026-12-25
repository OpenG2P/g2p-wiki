---
title: 'SPAR Development: Repositories'
type: source
slug: source-gitbook-spar-development-repositories
sources:
  - gitbook/spar/development/repositories.md
related: []
tags:
  - spar
  - repositories
  - consolidation
  - monorepo
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 911d0d28a025d70ecb8fc5982a576ee6d55187df071292b86d58dcab82a09b7b
source_urls:
  - https://docs.openg2p.org/products/spar/development/repositories
---
## Origin

GitBook documentation page at `gitbook/spar/development/repositories.md`, describing the source code repository structure for the SPAR subsystem.

## Summary

All SPAR source code lives in a single consolidated repository at `github.com/OpenG2P/spar`. The repository is organised into three top-level directories: `core/` for Python projects, `docker/` for API image Dockerfiles, and `deployment/` for the `openg2p-spar` Helm chart and uninstall scripts. This consolidation replaced four previously separate repositories. The Self-Service components, which were formerly their own repos, were removed in v2.0 and superseded by the Beneficiary Portal API.

## Key claims

- SPAR uses a single monorepo (`github.com/OpenG2P/spar`) rather than multiple repositories.
- The `core/` directory contains four Python projects: `models`, `mapper-core`, `mapper-partner-api`, and `bene-portal-api`.
- The `deployment/` directory contains the `openg2p-spar` Helm chart under `charts/openg2p-spar` and an uninstall script at `scripts/uninstall-spar.sh`.
- Four previously separate repos — `openg2p-spar-mapper-api`, `openg2p-spar-self-service`, `openg2p-spar-self-service-ui`, and `openg2p-spar-deployment` — were consolidated into the single `spar` repo.
- The Self-Service components were removed in v2.0 and replaced by the Beneficiary Portal API (`bene-portal-api`).
- SPAR test plans (functional and load testing) are stored in a Google Drive folder, not in the repository.

## Terminology introduced

- **SPAR** — Social Payments Account Registry; the subsystem described by this source.
- **mapper-core** — Python project in `core/` implementing core mapper logic.
- **mapper-partner-api** — Python project in `core/` exposing the partner-facing mapper API.
- **bene-portal-api** — Python project in `core/` serving as the Beneficiary Portal API, introduced in v2.0 to replace the Self-Service components.
- **openg2p-spar** — name of the Helm chart used to deploy the SPAR subsystem.

## Cross-references

- SPAR subsystem (OpenG2P)
- Beneficiary Portal API
- OpenG2P Helm chart (`openg2p-spar`)
- Google Drive SPAR test plans folder

## Notes for synthesis

- The consolidation from four repos into one is a significant structural fact worth surfacing in any entity page for SPAR — the old repo names may appear in external references or forks.
- The removal of Self-Service in v2.0 is a breaking architectural change; entity pages should flag deprecated paths clearly.
- Test plans live outside the repo (Google Drive), not under `raw/` — they cannot be ingested from the repo alone. The entity page should note this gap.

## Links in the source

- [spar](https://github.com/OpenG2P/spar)
