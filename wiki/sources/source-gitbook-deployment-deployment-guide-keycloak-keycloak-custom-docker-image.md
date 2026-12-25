---
title: Keycloak Custom Docker Image
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image
sources:
  - gitbook/deployment/deployment-guide/keycloak/keycloak-custom-docker-image.md
related: []
tags:
  - keycloak
  - docker
  - deployment
  - themes
  - identity
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 4db267496cd4948473fc0b6ca30b66dba3eeeaaf02c832b31b696c7eec882197
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/keycloak/keycloak-custom-docker-image
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-custom-docker-image.md`, part of the OpenG2P deployment guide for Keycloak.

## Summary

OpenG2P maintains a custom Keycloak Docker image based on Bitnami Keycloak 24.0.5 (Debian 12) that pre-bakes branded login and admin themes into the image layer rather than mounting them at runtime via ConfigMaps. The rationale for this approach is that themes contain binary assets, deep directory structures (21+ files across 6+ subdirectories), and would exceed the 1 MB ConfigMap size limit. The image is published to Docker Hub under `openg2p/keycloak` with tags following the format `24.0.5-debian-12-r1-g2pN`. Builds are triggered via manual GitHub Actions workflow dispatch from the `keycloak-themes` repository. After deployment, themes must be activated per realm through the Keycloak Admin Console.

## Key claims

- The custom image is built on `openg2p/keycloak:24.0.5-debian-12-r1` (Bitnami Keycloak 24.0.5 on Debian 12).
- Three themes are bundled: `g2p-advisor` (login only, dark-themed with gold accents), `staff-portal` (login + admin), and `openg2p-admin` (login + admin for the master realm).
- ConfigMap mounting was explicitly rejected due to binary assets, nested directory depth, and the 1 MB ConfigMap size limit.
- Image tags use the versioned suffix format `g2pN` (e.g., `g2p1`, `g2p4`); existing tags must never be overwritten to preserve rollback capability.
- Builds target `linux/amd64` only; Apple Silicon users must pass `--platform linux/amd64` for local builds.
- The workflow validates tag uniqueness on Docker Hub before pushing to prevent accidental overwrites.
- After deploying a new image, the Keycloak Helm chart values must be updated to reference the new tag and Keycloak redeployed.
- Theme activation is per-realm and takes effect immediately for new sessions.
- As of 2026-12-01 (`g2p4`), the login username field is labelled "Username or email" across staff-portal, agent-portal, and partner-portal themes.

## Terminology introduced

- `g2pN` — versioning suffix appended to the base Keycloak image tag for each OpenG2P-customised build (e.g., `g2p1`, `g2p4`).
- `g2p-advisor` — dark-themed Keycloak login theme with OpenG2P branding and gold accents, supporting login, OTP, password reset, and email verification flows.
- `staff-portal` — Keycloak login and admin console theme for the OpenG2P Staff Portal.
- `openg2p-admin` — Keycloak login and admin console theme for the Keycloak Master Realm, titled "OpenG2P Admin".

## Cross-references

- Keycloak (identity provider used across OpenG2P deployments)
- OpenG2P Staff Portal (uses `staff-portal` theme)
- G2P Advisor (uses `g2p-advisor` theme)
- OpenG2P Helm charts (`openg2p.github.io/openg2p-helm`)
- `keycloak-themes` GitHub repository (`github.com/OpenG2P/keycloak-themes`)
- Docker Hub (`hub.docker.com/r/openg2p/keycloak`)

## Notes for synthesis

- The source references `agent-portal` and `partner-portal` as selectable login themes in the Keycloak Admin Console dropdown, but these are not described as bundled themes in the "Included themes" table — they may come from a different image layer or be added in a build not documented here. Worth flagging if an entity page for those portals is synthesised.
- Tag history is sparse (only `g2p1` and `g2p4` documented); intermediate tags `g2p2` and `g2p3` are not described. The full changelog is at an external URL (`openg2p.github.io/versions/keycloak-themes/CHANGELOG.html`), not in `raw/`.

## Links in the source

- [https://github.com/OpenG2P/keycloak-themes](https://github.com/OpenG2P/keycloak-themes)
- [keycloak-themes/Dockerfile](https://github.com/OpenG2P/keycloak-themes/blob/main/Dockerfile)
- [keycloak-themes/.github/workflows/docker-build.yml](https://github.com/OpenG2P/keycloak-themes/blob/main/.github/workflows/docker-build.yml)
- [Actions tab](https://github.com/OpenG2P/keycloak-themes/actions)
