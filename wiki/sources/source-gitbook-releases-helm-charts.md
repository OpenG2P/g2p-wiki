---
title: Helm Charts
type: source
slug: source-gitbook-releases-helm-charts
sources:
  - gitbook/releases/helm-charts.md
related: []
tags:
  - helm
  - kubernetes
  - deployment
  - charts
  - rancher
  - versioning
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 7c6fdd77ec086892fa4ead6c415dc45f8e419f74c564270e49a0dd478a504e5e
source_urls:
  - 'https://docs.openg2p.org/latest/releases/helm-charts'
---
## Origin

GitBook documentation page at `gitbook/releases/helm-charts.md` describing OpenG2P's Helm chart infrastructure for Kubernetes deployments.

## Summary

OpenG2P provides Helm charts for all its components to support Kubernetes deployments. Charts are hosted per-module in dedicated GitHub deployment repositories and published to a central public Helm repository at `https://openg2p.github.io/openg2p-helm`. Publishing is automated via GitHub Actions but can also be done manually. Charts can be made available in Rancher Apps via an annotation-based automatic publishing mechanism or a manual index update procedure. Chart versions follow a three-digit scheme and may diverge from the Docker image version inside the chart, though major and minor versions generally align; frozen (release) charts carry a plain three-digit version while non-frozen charts carry a `-develop` suffix. Large charts are split into parts to work around the 1 MB Kubernetes ETCD secrets limit.

## Key claims

- Social Registry Helm charts are in `https://github.com/OpenG2P/openg2p-social-registry-deployment/`.
- PBMS Helm charts are in `https://github.com/OpenG2P/openg2p-pbms-deployment`.
- SPAR Helm charts are in `https://github.com/OpenG2P/openg2p-spar-deployment/`.
- G2P Bridge Helm charts are in `https://github.com/OpenG2P/openg2p-g2p-bridge-deployment`.
- All charts are published to `https://openg2p.github.io/openg2p-helm`, sourced from the `gh-pages` branch of the `openg2p-helm` repository.
- Automatic chart publishing is triggered by a GitHub Actions workflow at `https://github.com/OpenG2P/openg2p-deployment/blob/main/.github/workflows/push_trigger.yml`.
- Manual publishing requires running `helm package`, copying `.tgz` files to the `openg2p-helm` repo's `gh-pages` branch root, and executing `./publish.sh`.
- To expose a chart in Rancher Apps automatically, add the annotation `openg2p.org/add-to-rancher: ""` to `Chart.yaml`.
- For manual Rancher publishing, the chart zip is placed in the `/rancher` folder and `helm repo index --url ../ . --merge index.yaml` is run.
- Helm chart version is defined by the `version` field in `Chart.yaml`; chart version MAY NOT match the Docker image version inside the chart, but major and minor versions generally match.
- A three-digit chart version (e.g., `1.4.2`) is considered "frozen"; non-frozen charts carry a `-develop` suffix (e.g., `1.4.0-develop`, `0.0.0-develop`).
- Charts are split into parts to work around the 1 MB Kubernetes ETCD secrets size limit.

## Terminology introduced

- **Frozen chart version** — a plain three-digit Helm chart version (e.g., `1.4.2`) indicating a stable, release-grade chart, as opposed to a `-develop`-suffixed version.
- **`openg2p.org/add-to-rancher` annotation** — a `Chart.yaml` annotation that triggers automatic inclusion of the chart in Rancher Apps catalogue.
- **`gh-pages` branch** — the branch of the `openg2p-helm` repository from which the public Helm repository website is served.

## Cross-references

- Social Registry module and its deployment repository
- PBMS (Programme and Benefit Management System) and its deployment repository
- SPAR and its deployment repository
- G2P Bridge and its deployment repository
- Rancher UI for chart installation
- OpenG2P versioning conventions (referenced as `versioning.md#frozen-versions`)
- `openg2p-helm` GitHub repository

## Notes for synthesis

- The source references `versioning.md#frozen-versions` for details on frozen versions; that page should be cross-linked when synthesising versioning concepts.
- The 1 MB ETCD secrets limit and chart-splitting workaround is a notable operational constraint worth capturing in a deployment-concepts entity or comparison page.
- The Social Registry link in the source table points to an `_archive` path (`../products/registry/registry/_archive/social-registry/`), suggesting the Social Registry documentation may have been restructured; synthesis should verify the current canonical location.
