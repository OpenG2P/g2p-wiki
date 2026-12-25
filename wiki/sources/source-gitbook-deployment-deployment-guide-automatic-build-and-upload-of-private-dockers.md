---
title: Automatic Build and Upload of Private Dockers
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-automatic-build-and-upload-of-private-dockers
sources:
  - >-
    gitbook/deployment/deployment-guide/automatic-build-and-upload-of-private-dockers.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - deployment
  - docker
  - ci-cd
  - github-actions
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b1323f8ace2044438d8f4c749c37206a59d00d63f8837e22bbcc29c5aaae544e
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/automatic-build-and-upload-of-private-dockers
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/automatic-build-and-upload-of-private-dockers.md`, part of the OpenG2P deployment guide series.

## Summary

This guide describes how to set up automated Docker image builds and uploads to Docker Hub from private GitHub repositories. It uses GitHub Actions together with the `openg2p-packaging` repo (added as a git submodule) to standardise the build pipeline. The workflow triggers automatically on PR merges. Three Docker Hub secrets and a repository-level Actions permission setting are required to wire it up.

## Key claims

- A private Docker Hub repository must be created for each image, and a dedicated bot user with read/write access must be provisioned on Docker Hub before configuring the workflow.
- The `openg2p-packaging` repository is added as a git submodule under `.github/docker_packaging`; this is the canonical source of the build tooling.
- Package files describing the modules to build (Social Registry, PBMS, etc.) are placed under `.github/docker_packages/` and must use sample templates from `openg2p-packaging/samples/sample-packages-for-private-repo`.
- The workflow file [`docker_build.yml`](https://github.com/OpenG2P/openg2p-packaging/blob/main/samples/docker-build.yml) is copied from `openg2p-packaging/samples/docker-build.yml` and customised per repo (SERVICE_NAME, repo name).
- Three GitHub Actions secrets are required: `DOCKER_HUB_ACTOR`, `DOCKER_HUB_ORGANIZATION`, and `DOCKER_HUB_TOKEN`.
- The repo must have "Allow all actions and reusable workflows" enabled under Settings → Actions → General.
- The workflow fires automatically when a PR is merged into the private repo.

## Terminology introduced

- **docker_packages** — folder under `.github/` holding per-module package descriptor files used by the build pipeline.
- **docker_packaging** — git submodule folder (cloned from `openg2p-packaging`) containing the shared build tooling.
- **SERVICE_NAME** — workflow variable that must be set to the target Docker Hub repository name.

## Cross-references

- openg2p-packaging repository (provides sample package files and [`docker_build.yml`](https://github.com/OpenG2P/openg2p-packaging/blob/main/samples/docker-build.yml) template)
- Social Registry module (cited as an example module with a package file)
- PBMS module (cited as an example module with a package file)
- Docker Hub (target registry for built images)
- GitHub Actions (CI/CD platform executing the workflow)

## Notes for synthesis

- This guide covers only the private-repo case; the public repo build path is presumably handled differently (likely by Docker Hub's native GitHub integration or a separate workflow). The distinction is worth flagging in any deployment entity page.
- No versioning or tagging strategy is described — it is unclear how image tags are derived from branch/commit state.
- The guide assumes a single organisation owns both the private GitHub repo and the Docker Hub org; multi-org or multi-registry scenarios are not addressed.

## Links in the source

- [sample package files](https://github.com/OpenG2P/openg2p-packaging/tree/main/samples/sample-packages-for-private-repo)
