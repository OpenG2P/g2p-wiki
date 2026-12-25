---
title: Keycloak Themes
type: entity
slug: entity-keycloak-themes
commit_sha: 4d49e41d6687af6e36b2589be900e10cec48d60a
sources:
  - raw/repos/keycloak-themes/README.md
  - raw/repos/keycloak-themes/Dockerfile
related: []
tags:
  - keycloak
  - authentication
  - ui
  - themes
  - portals
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/keycloak-themes/blob/4d49e41d6687af6e36b2589be900e10cec48d60a/README.md
  - >-
    https://github.com/OpenG2P/keycloak-themes/blob/4d49e41d6687af6e36b2589be900e10cec48d60a/Dockerfile
input_hash: 0bf0157332dfb36dca057f9d84b0104891e57d067e4e74e508702197823d0878
---
## Purpose

A packaging repository that bundles custom Keycloak login and UI themes for the five OpenG2P portal surfaces: `g2p-advisor`, `staff-portal`, `agent-portal`, `partner-portal`, and `openg2p-admin`. It produces a single Docker image layered on top of the Bitnami Keycloak base image, with each theme dropped into Keycloak's standard themes directory. The repo has no application logic of its own — its sole job is to version and ship the visual identity of Keycloak-gated portals as a standalone deployable artefact.

## Public surface

No HTTP API surface. This entity is a build artefact: a Docker image that extends Keycloak and is consumed by the platform's Keycloak deployment. The five themes (`g2p-advisor`, `staff-portal`, `agent-portal`, `partner-portal`, `openg2p-admin`) are Keycloak-native theme directories referenced by realm configuration, not by any external API.

## Data model

No data model. All assets are static (CSS, templates, images). Theme state lives in Keycloak realm configuration, not in a database owned by this repo.

## Rationale

Sources are silent on the rationale for isolating themes in a dedicated repository. No design notes or ADRs are present in the structural files. Set `confidence: low` — an admin familiar with the deployment history should fill this in.

## State and lifecycle

Not applicable. Static theme assets carry no lifecycle state.

## Dependencies

- **openg2p/keycloak:24.0.5-debian-12-r1** — Bitnami-packaged Keycloak 24.0.5 (Debian 12) used as the base Docker image. The version is load-bearing: Keycloak theme format varies across major versions.

No OpenG2P internal service dependencies.

## Cross-layer flows

Each portal's authentication flow passes through the Keycloak instance that serves this image's themes, but no flow pages exist for those portal login flows yet — no flow page exists yet.

## Deployment shape

Single Docker image. The Dockerfile is the complete build definition. Each theme is a directory in the repo root; the image copies all five into `/opt/bitnami/keycloak/themes/`. The image is consumed by whatever Helm chart or Compose file deploys Keycloak for the OpenG2P platform — that configuration is not in this repository.

See [`raw/repos/keycloak-themes/Dockerfile`](https://github.com/OpenG2P/keycloak-themes/blob/develop/Dockerfile) for the full image definition.

## Where to read deeper

- [`raw/repos/keycloak-themes/Dockerfile`](https://github.com/OpenG2P/keycloak-themes/blob/develop/Dockerfile) — the complete build spec; names all five themes and the base image version.
- [`raw/repos/keycloak-themes/README.md`](https://github.com/OpenG2P/keycloak-themes/blob/develop/README.md) — single-sentence overview pointing to `docs.openg2p.org`.
