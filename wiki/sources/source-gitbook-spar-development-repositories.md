---
title: 'SPAR Development: Repositories'
type: source
slug: source-gitbook-spar-development-repositories
sources:
  - gitbook/spar/development/repositories.md
related:
  - entity-openg2p-deployment
  - entity-spar
tags:
  - spar
  - repositories
  - consolidation
  - architecture
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 911d0d28a025d70ecb8fc5982a576ee6d55187df071292b86d58dcab82a09b7b
source_urls:
  - 'https://docs.openg2p.org/latest/spar/development/repositories'
---
## Origin

GitBook page at `gitbook/spar/development/repositories.md`, part of the SPAR development documentation section.

## Summary

All SPAR source code resides in a single consolidated repository (`github.com/OpenG2P/spar`). The repository is structured into three top-level directories: `core/` for Python projects, `docker/` for API Dockerfiles, and `deployment/` for the `openg2p-spar` Helm chart and uninstall script. This consolidation replaced four previously separate repositories that existed prior to the v2.0 release. The v2.0 release also removed the Self-Service components and replaced them with the Beneficiary Portal API.

## Key claims

- All SPAR source code lives in one repository: `github.com/OpenG2P/spar`.
- The `core/` directory contains four Python projects: `models`, `mapper-core`, `mapper-partner-api`, and `bene-portal-api`.
- The `docker/` directory contains Dockerfiles for the API images.
- The `deployment/` directory contains the `openg2p-spar` Helm chart at `charts/openg2p-spar` and an uninstall script at `scripts/uninstall-spar.sh`.
- Four previously separate repositories — `openg2p-spar-mapper-api`, `openg2p-spar-self-service`, `openg2p-spar-self-service-ui`, and `openg2p-spar-deployment` — were consolidated into `openg2p-spar`.
- The Self-Service components were removed in v2.0 and replaced by the Beneficiary Portal API (`bene-portal-api`).
- SPAR test plans (functional and load testing) are in a Google Drive folder.

## Terminology introduced

- **SPAR** — the Social Payments Account Registry subsystem; its full source now lives in one consolidated repo.
- **mapper-core** — a Python project within SPAR's `core/` directory.
- **mapper-partner-api** — a Python project within SPAR's `core/` directory providing a partner-facing API layer.
- **bene-portal-api** — the Beneficiary Portal API, introduced in v2.0 as the replacement for the removed Self-Service components.
- **openg2p-spar Helm chart** — the Kubernetes deployment chart for SPAR, located at `charts/openg2p-spar` within the consolidated repo.

## Cross-references

- SPAR consolidated repository (`github.com/OpenG2P/spar`)
- Beneficiary Portal API (successor to Self-Service in v2.0)
- OpenG2P Helm chart infrastructure

## Notes for synthesis

- The removal of Self-Service components in v2.0 and their replacement by `bene-portal-api` is a meaningful architectural decision — entity pages for SPAR should reflect this lifecycle change and not imply Self-Service still exists.
- The consolidation from four repos to one is relevant context for any entity page describing SPAR's structure; it explains why deployment, API, and core logic all share one repo root.
- Google Drive link for test plans is referenced but not ingested; functional and load test coverage details are unavailable from this source alone.
