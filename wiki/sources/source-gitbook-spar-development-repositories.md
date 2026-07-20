---
title: 'SPAR Development: Repositories'
type: source
slug: source-gitbook-spar-development-repositories
sources:
  - gitbook/spar/development/repositories.md
related:
  - entity-spar
tags:
  - spar
  - repositories
  - consolidation
  - monorepo
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 6e49b75bdc4e80bc9995b77fe96a516e3e650c89fa011555a1aeb5fb4c2b6b64
source_urls:
  - 'https://docs.openg2p.org/latest/spar/development/repositories'
---
## Origin

GitBook page at `gitbook/spar/development/repositories.md`, under the SPAR development section of the OpenG2P documentation.

## Summary

All SPAR source code lives in a single consolidated repository at `gitlab.com/openg2p/spar/spar`. The repo is structured into three top-level directories: `core/` (Python projects), `docker/` (Dockerfiles), and `deployment/` (Helm chart and uninstall script). This consolidation replaced four previously separate repositories. The v2.0 release removed the Self-Service components entirely, replacing them with the Beneficiary Portal API.

## Key claims

- SPAR uses a monorepo layout with `core/`, `docker/`, and `deployment/` top-level directories.
- `core/` contains four Python projects: `models`, `mapper-core`, `mapper-partner-api`, and `bene-portal-api`.
- `deployment/` contains the `openg2p-spar` Helm chart at `charts/openg2p-spar` and an uninstall script at `scripts/uninstall-spar.sh`.
- The previously separate repos `openg2p-spar-mapper-api`, `openg2p-spar-self-service`, `openg2p-spar-self-service-ui`, and `openg2p-spar-deployment` have been consolidated into `openg2p-spar`.
- The Self-Service components were removed in v2.0 and replaced by the Beneficiary Portal API (`bene-portal-api`).
- SPAR test plans (functional and load testing) are hosted in a Google Drive folder.

## Terminology introduced

- **SPAR** — the Social Payments Account Registry subsystem, now maintained as a consolidated monorepo.
- **mapper-core** — the core mapper Python project within SPAR.
- **mapper-partner-api** — the partner-facing mapper API Python project within SPAR.
- **bene-portal-api** — the Beneficiary Portal API, introduced in v2.0 as a replacement for the removed Self-Service components.
- **Self-Service** — a component family (self-service backend + UI) removed in SPAR v2.0.

## Cross-references

- SPAR consolidated repository (`gitlab.com/openg2p/spar/spar`)
- `openg2p-spar` Helm chart
- Beneficiary Portal API
- SPAR test plans (functional and load testing) in Google Drive

## Notes for synthesis

The consolidation from four repos to one is a significant structural fact for the entity page — the entity-spar page should reflect the monorepo layout and note the removal of Self-Service in v2.0. The source does not describe what the Self-Service components did before removal, which is a gap for understanding the v2.0 scope change. The Google Drive link for test plans is mentioned but not ingested.
