---
title: Keycloak Custom Docker Image
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image
sources:
  - gitbook/deployment/deployment-guide/keycloak/keycloak-custom-docker-image.md
related:
  - entity-openg2p-deployment
  - entity-openg2p-helm
tags:
  - keycloak
  - docker
  - deployment
  - themes
  - branding
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 003a2e7edd5f02c7948ddef5bf62af2d565d137a2906f1ac53e44e6d0a3579d2
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/keycloak-custom-docker-image
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-custom-docker-image.md`, from the OpenG2P deployment guide section on Keycloak.

## Summary

OpenG2P maintains a custom Keycloak Docker image based on Bitnami Keycloak 24.0.5 (Debian 12) that bakes OpenG2P-branded login and admin themes directly into the image layer. The custom approach was chosen over ConfigMap theme mounting because themes contain binary assets (PNGs), have deep nested directory structures (21+ files across 6+ subdirectories), and would exceed the 1 MB ConfigMap size limit. Three themes are bundled: `g2p-advisor` (login only), `staff-portal` (login + admin), and `openg2p-admin` (login + admin). The image is tagged using a `g2pN` versioning suffix (e.g., `openg2p/keycloak:24.0.5-debian-12-r1-g2p1`) and is built via a manual GitHub Actions workflow dispatch; existing tags must never be overwritten to preserve rollback capability. After deployment, themes must be activated per-realm through the Keycloak Admin Console's Realm Settings > Themes tab.

## Key claims

- Base image is `openg2p/keycloak:24.0.5-debian-12-r1`, derived from Bitnami Keycloak 24.0.5 on Debian 12.
- Custom image source code lives at `github.com/OpenG2P/keycloak-themes`.
- ConfigMap-based theme mounting was explicitly rejected due to binary assets, directory depth, and the 1 MB ConfigMap size limit.
- A single `COPY` instruction per theme is the mechanism for baking themes into the image layer.
- Three named themes are included: `g2p-advisor` (dark login with gold accents, supports login/OTP/password-reset/email-verification), `staff-portal` (login + admin console), `openg2p-admin` (login + admin console for the Keycloak Master Realm).
- Image versioning uses an incrementing `g2pN` suffix; overwriting an existing tag is prohibited.
- The build pipeline is a manual workflow dispatch ("Build and Push Keycloak with Themes") in the `keycloak-themes` repo; requires org secrets `docker_hub_actor` and `docker_hub_token`.
- The workflow validates tag format, checks that the tag does not already exist on Docker Hub, builds for `linux/amd64`, and pushes to Docker Hub.
- After a new image is published, the Keycloak Helm chart values must be updated to reference the new tag and Keycloak redeployed.
- Theme activation is per-realm and takes effect immediately for new sessions.
- First published tag `24.0.5-debian-12-r1-g2p1` was built on 2026-04-03.

## Terminology introduced

- **g2pN suffix** — the OpenG2P-specific version suffix appended to the Bitnami base tag (e.g., `g2p1`, `g2p2`) to track incremental theme changes while preserving rollback via immutable tags.
- **g2p-advisor** — OpenG2P-branded dark login theme with gold accents, scoped to the G2P Advisor realm.
- **staff-portal** — login and admin console theme for the OpenG2P Staff Portal realm.
- **openg2p-admin** — login and admin console theme for the Keycloak Master Realm, titled "OpenG2P Admin".

## Cross-references

- OpenG2P Keycloak deployment (Helm chart at `openg2p.github.io/openg2p-helm`)
- `keycloak-themes` repository on GitHub (`github.com/OpenG2P/keycloak-themes`)
- OpenG2P Docker Hub (`hub.docker.com/r/openg2p/keycloak`)
- Keycloak Admin Console (realm-level theme configuration)
- GitHub Actions ("Build and Push Keycloak with Themes" workflow)

## Notes for synthesis

- The document is scoped exclusively to the custom image build and deployment process; it does not describe Keycloak configuration beyond theme activation.
- No mention of how Helm chart values are structured beyond the `image.tag` field; the full chart reference is external.
- The tag history table contains only one entry (`g2p1`, 2026-04-03), indicating this is a relatively new artefact as of the source date.
- The document does not address multi-realm scenarios or how the three themes map to specific OpenG2P product deployments — that context would need to come from other sources.
