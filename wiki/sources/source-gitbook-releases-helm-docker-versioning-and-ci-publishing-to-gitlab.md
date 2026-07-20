---
title: Publishing to GitLab — Helm and Docker Artifact Publishing
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-publishing-to-gitlab
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/publishing-to-gitlab.md
related: []
tags:
  - ci-cd
  - gitlab
  - helm
  - docker
  - publishing
  - packaging
  - air-gap
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: b052ea77bd908a8dc98140fc299094f0b9fcb7ef04f8081d35b21ec528212e07
source_urls:
  - >-
    https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci/publishing-to-gitlab
---
## Origin

GitBook page at `gitbook/releases/helm-docker-versioning-and-ci/publishing-to-gitlab.md`, part of the Helm/Docker versioning and CI section of the OpenG2P documentation.

## Summary

This source describes how the central OpenG2P CI pipeline can publish Docker images and Helm charts to GitLab (Container Registry + Helm Package Registry) instead of the classic Docker Hub and `openg2p-helm` gh-pages targets. The GitLab target satisfies four requirements not met by Docker Hub or GHCR: co-location of charts and images in one project, a single Rancher HTTP Helm repo URL that lists all charts, per-project private visibility with deploy tokens, and a single login system. The publish target is declarative and per-repo — a repo opts into GitLab by setting specific CI inputs (`registry: registry.gitlab.com` and `chart-gitlab-project`), while unchanged repos stay on the classic target. The layout convention places images in each product's own GitLab project and all charts in a single shared `charts` project so Rancher only needs one HTTP Helm repo URL. For customers, the same model works on a self-hosted GitLab instance, making it the strategic choice for air-gapped deployments because GitLab serves as a single system for source, CI, container registry, and Helm catalogue.

## Key claims

- The CI pipeline supports three publish targets — classic (Docker Hub + gh-pages), GHCR (OCI), and GitLab — selectable per repo via caller-stub inputs; `consent-manager` is the reference GitLab repo.
- GHCR was evaluated and rejected because it disables the registry catalog API, preventing Rancher from enumerating charts as a single HTTP Helm repo; GitLab's index-based Helm registry (`index.yaml`) is what enables a single browsable Rancher repo.
- The layout convention is: images go to the product's own GitLab project Container Registry; every repo's Helm chart goes to a single shared `charts` project's Helm Package Registry — violating this (giving each product its own chart project) would require N Rancher repos instead of one.
- Switching a repo to the GitLab target requires setting `registry: registry.gitlab.com`, `namespace`, and `chart-gitlab-project` in the caller stub, plus providing `gitlab_registry_user` and `gitlab_registry_token` secrets.
- GitLab requires an explicit project to exist before pushing — it does not auto-create a project on first push (though it auto-creates the image path within an existing project).
- A single group-level deploy token with `write_registry` and `write_package_registry` scopes covers all projects under the group; pulling from public projects is anonymous.
- When adding the GitLab Helm catalogue to Rancher, the numeric project ID must be used in the URL (not the `group/project` encoded path); using the encoded path causes Rancher to mangle relative tarball URLs, producing `gzip: invalid header` errors when opening chart details even though listings appear correctly.
- For air-gapped or on-prem customers, the same pipeline can target a self-hosted GitLab instance by setting `chart-gitlab-host` and `registry` to customer-controlled hostnames, making the entire supply chain (source, CI, images, charts) operate within the customer's network.
- Source code and CI still run on GitHub; only the publish step targets GitLab. A GitLab CI wrapper for repos hosted on GitLab is planned but not yet implemented.
- The GitLab chart push enforces the same immutability guard as all other targets — it refuses to overwrite an already-published version.

## Terminology introduced

- **Classic target** — the default publish target: Docker Hub for images, `openg2p-helm` gh-pages for Helm charts.
- **GitLab target** — publish destination where images go to `registry.gitlab.com` and charts go to a GitLab project's Helm Package Registry.
- **`chart-gitlab-project`** — the CI input that selects the GitLab chart publish path and specifies which GitLab project's Helm registry receives the chart.
- **Shared `charts` project** — a single GitLab project (`openg2p/charts`) whose Helm Package Registry receives charts from every OpenG2P repo, enabling a single Rancher HTTP Helm repo URL.
- **Deploy token (push)** — a group-level GitLab credential with write scopes used by CI to push images and charts; distinct from the read-only pull token given to Rancher and Kubernetes.
- **`chart-gitlab-channel`** — the Helm channel segment in the repo-add URL (default: `stable`).
- **Immutability guard** — CI-enforced check that refuses to overwrite a version already present in any target registry.

## Cross-references

- CI pipeline (`ci-pipeline.md`) — the reusable GitHub Actions workflow that the GitLab publish path is part of.
- `openg2p-packaging` repository — holds the reusable `@v1` workflow (`build-publish.yml`).
- `consent-manager` — the reference product that has already switched to the GitLab publish target.
- `openg2p/charts` — the shared GitLab project that serves as the unified Helm catalogue.
- Rancher — the Kubernetes fleet manager that consumes the GitLab HTTP Helm repo.
- OpenG2P GitLab Repositories overview (`operations/deployment/gitlab-repositories.md`) — broader context on what is hosted on GitLab.
- Onboarding a new repo (`onboarding-a-new-repo.md`) — classic-target onboarding counterpart.

## Notes for synthesis

- The GitLab CI wrapper for repos hosted on GitLab is explicitly stated as planned but not yet implemented; any entity or playbook page covering CI should note this gap.
- The Rancher numeric-ID quirk (encoded-path form causing gzip errors on chart detail pages, not on listing) is a non-obvious operational footgun worth surfacing in any deployment playbook.
- The strategic framing — GitLab as "one system for all of it" vs Harbor/Zot solving only the registry — should inform the rationale section of any entity page covering the packaging or deployment pipeline.
- The note that Docker Hub retains advantages for public images (discoverability, Docker-Sponsored OSS program) implies a deliberate dual-lane strategy: public images stay classic, private/customer images move to GitLab; synthesis should not present these as mutually exclusive.
