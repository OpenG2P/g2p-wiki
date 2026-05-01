---
title: "Registry Docker Packaging Guide"
type: source
slug: source-gitbook-docker-packaging-guide
sources: [gitbook/products/registry/registry/social-registry/developer-zone/docker-packaging-guide.md]
related: []
tags: [docker, registry, packaging, deployment, developer-zone, social-registry]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/developer-zone/docker-packaging-guide.md`, part of the OpenG2P Social Registry developer zone documentation.

## Summary

This source describes how OpenG2P Registry Docker images are created, versioned, and published. Docker images are built via a GitHub Actions workflow (`package_docker.yml`) in the `openg2p-packaging` repository, triggered manually or from the command line. A plain-text package file drives the build: it specifies the Docker image name and tag, the base Odoo version, a regex of addons to strip, and versioned git references for each included module repository. Images are pushed to Docker Hub. The guide also covers prerequisites: tagging source repositories before building, and creating a GitHub PAT for any private repositories included in the package.

## Key claims

- Docker images for OpenG2P Registry are built by the `package_docker.yml` workflow in `github.com/OpenG2P/openg2p-packaging`.
- The package file format uses comment-prefixed directives: line 1 is the Docker image name and tag, line 2 is the base Odoo version, line 3 is a regex of addons to remove.
- Each dependency in the package file is referenced as `<alias> = git://<tag>//<repo-url>`, pinning both the version tag and the source repository.
- "Frozen" Docker images require all included repositories to be tagged (frozen) at matching versions.
- The `tag.yml` GitHub Actions workflow is used to tag individual repositories before a Docker build; it fails without creating a new tag if no changes exist since the previous version.
- The first line of the package file (Docker image name + tag) must be updated for every new release to avoid overwriting a previous tag on Docker Hub.
- Private repositories require a `OPENG2P_BOT_GITHUB_PAT` GitHub secret with read access; the OpenG2P Bot user needs Write permission on the target repository.
- After a successful build, the version details should be recorded on the Versions page for that component.

## Terminology introduced

- **Package file** — a plain-text file in `openg2p-packaging/packaging/packages/` that drives a Docker build: specifies the image name/tag, base Odoo version, addon exclusion regex, and pinned git references for each included module.
- **Frozen Docker** — a Docker image built from fully tagged (version-pinned) source repositories, implying no floating references.
- `OPENG2P_BOT_GITHUB_PAT` — GitHub secret holding a personal access token used to clone private repositories during Docker packaging.
- `package_docker.yml` — the GitHub Actions workflow that reads a package file and builds + pushes the resulting Docker image to Docker Hub.
- `tag.yml` — the GitHub Actions workflow used to tag an individual source repository before it is included in a Docker build.

## Cross-references

- openg2p-packaging repository (`github.com/OpenG2P/openg2p-packaging`)
- openg2p-registry repository (`github.com/openg2p/openg2p-registry`)
- openg2p-social-registry repository (`github.com/openg2p/openg2p-social-registry`)
- openg2p-social-registry-community-addons repository
- Social Registry Versions page
- Custom Odoo Docker Packaging deployment guide
- Automatic Build and Upload of Private Dockers deployment guide
- Docker Hub (image publication target)

## Notes for synthesis

- The guide is procedural and developer-facing; it does not document the runtime behaviour of the Social Registry itself.
- The example package file references version `v1.3.0` of `openg2p-registry` and `openg2p-social-registry`, and `v1.2.2` of `openg2p-social-registry-community-addons` — these are illustrative, not current canonical versions.
- The deployment guides referenced (custom packaging, private Docker auto-build) are in a separate deployment section of the GitBook; their content is not reproduced here and should be sourced separately.
- No information is provided about the CI/CD schedule or frequency of Docker releases; build cadence is fully manual (workflow-triggered).
