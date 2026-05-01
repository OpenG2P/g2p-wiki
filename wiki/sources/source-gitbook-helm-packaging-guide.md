---
title: "Registry Helm Chart 2.x — Packaging Guide"
type: source
slug: source-gitbook-helm-packaging-guide
sources: [gitbook/products/registry/registry/social-registry/deployment/helm-packaging-guide.md]
related: []
tags: [helm, deployment, social-registry, packaging, devops]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/deployment/helm-packaging-guide.md`, documenting how to create a Helm package for the Social Registry (2.x chart series).

## Summary

This source describes the step-by-step process for cutting a 2.x Helm chart release for the OpenG2P Social Registry. Charts are maintained in the `openg2p-social-registry-deployment` GitHub repository. The release process revolves around creating a temporary branch, freezing all dependency and Docker image versions, committing, tagging, and then deleting the temporary branch. A GitHub Actions workflow automatically packages the Helm charts and pushes them to the `openg2p-helm` repository upon tag creation. The guide explicitly warns that chart changes must be pushed from a local clone rather than edited directly on GitHub, because the GitHub Actions trigger depends on how the push is made.

## Key claims

- The 2.x Helm chart series applies to all Social Registry charts with a 2.x version; a separate 3.x+ architecture and chart set exists.
- Helm charts for Social Registry are located in the GitHub repository `OpenG2P/openg2p-social-registry-deployment`.
- The release workflow requires creating a temporary branch (named after the version or a generic name like `temp`) off the desired release branch.
- All `Chart.yaml` files must be updated with a three-digit version string (no suffix) before tagging.
- All dependency chart versions must be frozen (no `develop` or pre-release references) before tagging.
- All Docker image tags in `values.yaml` must be pinned to a specific tagged version; multiple `image:` lines exist and must each be updated.
- A tag following project tagging conventions (e.g., `v1.3.1`) must be created from the temporary branch; this tag creation triggers the GitHub Actions packaging workflow automatically.
- After the GitHub Actions workflow completes, packaged charts are pushed to the `openg2p-helm` repository and become available in Rancher (requires a manual refresh of the Rancher Charts page).
- The temporary branch must be deleted after the tag is created.
- The Versions page in the documentation must be updated after tagging.
- Chart changes must **not** be committed directly on GitHub; they must be committed locally and pushed to the temporary branch, because the GitHub Actions trigger behaves differently depending on how the push originates.

## Terminology introduced

- **openg2p-social-registry-deployment** — the GitHub repository that holds Helm charts for the Social Registry.
- **openg2p-helm** — the GitHub repository that receives packaged Helm charts after the CI workflow runs.
- **Rancher Charts** — the Rancher UI surface where the packaged Helm charts become visible after the workflow completes.
- **2.x charts** — the Helm chart series that this guide applies to; superseded by a 3.x architecture going forward.

## Cross-references

- Social Registry (the product these charts deploy)
- Rancher (the Kubernetes management platform where charts are served)
- GitHub Actions (the CI/CD mechanism that packages and publishes charts)
- OpenG2P Versions page (must be updated as part of the release process)

## Notes for synthesis

- The guide is explicitly scoped to 2.x charts and notes that 3.x+ charts follow a changed deployment architecture; the entity or comparison page for Social Registry deployment should distinguish between these two generations.
- No concrete Helm values structure or chart dependency list is provided; deeper detail must be sourced from the actual repository files.
- The warning about GitHub Actions trigger behaviour (local push required) is an operational constraint worth preserving in any playbook that covers Social Registry releases.
