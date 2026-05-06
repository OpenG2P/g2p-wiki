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
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 003a2e7edd5f02c7948ddef5bf62af2d565d137a2906f1ac53e44e6d0a3579d2
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/keycloak-custom-docker-image
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-custom-docker-image.md`, documenting the OpenG2P custom Keycloak Docker image that bundles branded themes.

## Summary

OpenG2P maintains a custom Keycloak Docker image built on Bitnami Keycloak 24.0.5 (Debian 12) that bakes branded login and admin console themes directly into the image layer rather than mounting them at runtime via ConfigMaps. The ConfigMap approach was explicitly evaluated and rejected due to binary assets (PNG images), a deep directory structure of 21+ files across 6+ subdirectories, and the 1 MB ConfigMap size limit. Three themes are bundled: `g2p-advisor` (login only), `staff-portal` (login and admin), and `openg2p-admin` (login and admin). Images are versioned with an incrementing `g2pN` suffix, built for `linux/amd64` via manual GitHub Actions workflow dispatch from the `keycloak-themes` repository, and published to Docker Hub under `openg2p/keycloak`. After a new image is published, the Keycloak Helm chart values must be updated to reference the new tag and Keycloak redeployed; themes are then activated per realm through the Keycloak Admin Console.

## Key claims

- Base image is `openg2p/keycloak:24.0.5-debian-12-r1`, derived from Bitnami Keycloak 24.0.5 on Debian 12.
- Custom image tags follow the format `openg2p/keycloak:24.0.5-debian-12-r1-g2pN`, where N is an incrementing integer.
- The ConfigMap mount approach was rejected because themes contain binary assets (PNG images), have 21+ files across 6+ subdirectories, and the total size exceeds the 1 MB ConfigMap limit.
- Three themes are bundled: `g2p-advisor` (dark login page with gold accents for OpenG2P branding), `staff-portal` (login + admin for Staff Portal), and `openg2p-admin` (login + admin for the Keycloak Master Realm, titled "OpenG2P Admin").
- Images are built exclusively via manual workflow dispatch from GitHub Actions in the `keycloak-themes` repository; the workflow validates the `g2pN` format and checks that the tag does not already exist on Docker Hub before pushing.
- The build targets only `linux/amd64`; local builds on Apple Silicon require the `--platform linux/amd64` flag.
- The workflow requires organisation secrets `docker_hub_actor` and `docker_hub_token` under repository Settings.
- Existing tags must never be overwritten — a new `g2pN` suffix is required for every change to ensure rollback is always possible.
- After publishing a new image, the `image.tag` field in the Keycloak Helm chart values must be updated and Keycloak redeployed.
- Theme activation is per-realm: Keycloak Admin Console → Realm Settings → Themes tab; changes take effect immediately for new sessions.
- Theme source code is at `github.com/OpenG2P/keycloak-themes`; the Dockerfile uses a single `COPY` instruction per theme.
- The only published tag as of this document is `24.0.5-debian-12-r1-g2p1`, dated 2026-04-03.

## Terminology introduced

- **g2pN suffix** — the versioning scheme for custom Keycloak images; N is an incrementing integer appended after "g2p" (e.g., `g2p1`, `g2p2`, `g2p3`).
- **g2p-advisor** — a dark-themed Keycloak login page with OpenG2P branding and gold accents, supporting login, OTP, password reset, and email verification flows.
- **staff-portal** — Keycloak login and admin console themes for the OpenG2P Staff Portal.
- **openg2p-admin** — Keycloak login and admin console themes for the Keycloak Master Realm, displayed as "OpenG2P Admin".

## Cross-references

- Keycloak (identity provider used across OpenG2P deployments)
- Bitnami Keycloak (upstream base image provider)
- OpenG2P Helm chart (`openg2p-helm`, used to deploy Keycloak with theme image tag)
- Docker Hub (`openg2p/keycloak` repository)
- GitHub Actions (CI/CD pipeline for building and publishing the image)
- `keycloak-themes` repository (`github.com/OpenG2P/keycloak-themes`)

## Notes for synthesis

- The tag history table contains only one entry (`24.0.5-debian-12-r1-g2p1`, 2026-04-03), suggesting this custom image practice was newly formalised around that date.
- The source does not describe the internal file structure of the themes beyond the aggregate count (21+ files, 6+ subdirectories) cited in the ConfigMap comparison.
- No mention of `linux/arm64` support in the GitHub Actions workflow; only local macOS documentation references the platform flag, implying production images are amd64-only.
- The source does not specify which Helm chart version or values file path should be updated when bumping the image tag — entity synthesis should cross-reference the OpenG2P Helm chart source for that detail.
