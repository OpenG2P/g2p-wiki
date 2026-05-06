---
title: Automatic Build and Upload of Private Dockers
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-automatic-build-and-upload-of-private-dockers
sources:
  - >-
    gitbook/deployment/deployment-guide/automatic-build-and-upload-of-private-dockers.md
related: []
tags:
  - deployment
  - docker
  - github-actions
  - ci-cd
  - private-repo
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: b1323f8ace2044438d8f4c749c37206a59d00d63f8837e22bbcc29c5aaae544e
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/automatic-build-and-upload-of-private-dockers
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/automatic-build-and-upload-of-private-dockers.md`, covering CI/CD setup for building and pushing Docker images from private GitHub repositories to Docker Hub.

## Summary

This guide describes how to configure GitHub Actions to automatically build and publish Docker images from a private GitHub repository to Docker Hub whenever a pull request is merged. It requires creating a Docker Hub bot account with read/write access and a corresponding access token. The workflow relies on cloning the `openg2p-packaging` repository as a git submodule into the `.github/docker_packaging` folder of the private repo, then placing package definition files and a workflow YAML alongside it. GitHub repository secrets (`DOCKER_HUB_ACTOR`, `DOCKER_HUB_ORGANIZATION`, `DOCKER_HUB_TOKEN`) must be configured, and "Allow all actions and reusable workflows" must be enabled in the repository's Actions settings.

## Key claims

- A private Docker Hub repository must be created for each Docker image that will be uploaded.
- A dedicated bot user on Docker Hub with read/write access and an access token is required.
- The `openg2p-packaging` repo is added as a git submodule at `.github/docker_packaging` inside the private repository.
- Package files for modules (e.g., Social Registry, PBMS) are placed in `.github/docker_packages/`, using samples from `openg2p-packaging/samples/sample-packages-for-private-repo`.
- The workflow file `docker_build.yml` (from `openg2p-packaging/samples/docker-build.yml`) must be copied to `.github/workflows/` and customised with `SERVICE_NAME` and the repo name.
- Three GitHub Actions secrets are required: `DOCKER_HUB_ACTOR`, `DOCKER_HUB_ORGANIZATION`, and `DOCKER_HUB_TOKEN`.
- The GitHub Actions workflow triggers automatically on PR merge into the private repo.

## Terminology introduced

- **docker_packages** — folder inside `.github/` holding per-module package definition files that drive the Docker build.
- **docker_packaging** — git submodule cloned from `openg2p-packaging`, providing shared build tooling.
- **bot user** — a dedicated Docker Hub account (not a personal account) used for automated image push operations.

## Cross-references

- `openg2p-packaging` repository (GitHub, `OpenG2P` organisation) — provides sample package files and the `docker_build.yml` workflow template.
- Social Registry module — cited as an example module for which a package file would be created.
- PBMS (Payments and Benefits Management System) — cited as another example module.

## Notes for synthesis

- The guide is entirely procedural and references external sample files on GitHub; it does not reproduce the content of those files.
- No versioning or environment specifics (e.g., Ubuntu runner version, Docker Buildx version) are mentioned, which may become stale.
- The guide assumes the private repo follows the same structural conventions as OpenG2P public repos; no guidance is given for deviating layouts.
