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
  - releases
  - versioning
  - rancher
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 4ca66bd30775f731540509b13f694573f6dcfe0b9e26be743637ba9f00a4064f
source_urls:
  - https://docs.openg2p.org/operations/deployment/helm-charts
---
## Origin

GitBook page at `gitbook/releases/helm-charts.md` in the OpenG2P documentation repo, covering Helm chart distribution and versioning for all OpenG2P modules.

## Summary

OpenG2P provides Helm charts for Kubernetes deployment of all its components, with per-module source code hosted in dedicated deployment repositories (Social Registry, PBMS, SPAR, G2P Bridge). All charts are published to a public Helm repository at `https://openg2p.github.io/openg2p-helm`, maintained via the `gh-pages` branch of the `openg2p-helm` repo and updated automatically through a GitHub Actions workflow. Charts can also be surfaced in Rancher Apps by adding a specific annotation to [`Chart.yaml`](https://github.com/OpenG2P/openg2p-spar-deployment/blob/1.0.0/charts/spar/Chart.yaml) for automatic publishing, or via a manual indexing procedure for the Rancher catalogue. Chart versions follow a 3-digit scheme and may diverge from the Docker image version inside the chart; a chart is considered "frozen" at a 3-digit version, while non-frozen charts carry a `-develop` suffix. Large charts are split into parts to work around a 1 MB Kubernetes ETCD secrets limit.

## Key claims

- Helm chart source code for each major module lives in its own deployment repository: Social Registry → `openg2p-social-registry-deployment`, PBMS → `openg2p-pbms-deployment`, SPAR → `openg2p-spar-deployment`, G2P Bridge → `openg2p-g2p-bridge-deployment`.
- All published charts are hosted at `https://openg2p.github.io/openg2p-helm` via the `gh-pages` branch of the `openg2p-helm` repository.
- Automatic publishing is triggered via a GitHub Action in `openg2p-deployment/.github/workflows/push_trigger.yml`.
- Manual publishing requires running `./publish.sh` in the cloned `openg2p-helm` repo after copying packaged `.tgz` files.
- Charts are made available in Rancher Apps by adding the annotation `openg2p.org/add-to-rancher: ""` to [`Chart.yaml`](https://github.com/OpenG2P/openg2p-spar-deployment/blob/1.0.0/charts/spar/Chart.yaml); manual Rancher publishing uses `helm repo index` to update `index.yaml` in the `/rancher` folder.
- If Rancher chart annotations specify a fixed name and namespace, only one instance of the application can be installed; further installs become updates (e.g., the Monitoring app pattern).
- Helm chart version is defined in the `version` field of [`Chart.yaml`](https://github.com/OpenG2P/openg2p-spar-deployment/blob/1.0.0/charts/spar/Chart.yaml) and may differ from the Docker image version inside the chart; major and minor versions are generally aligned.
- A 3-digit chart version (e.g., `1.4.2`) is considered frozen per the versioning policy; `-develop` suffix (e.g., `1.4.0-develop`, `0.0.0-develop`) indicates a non-frozen chart on a branch.
- Large charts are split into multiple sub-charts purely to work around the 1 MB Kubernetes ETCD secrets limit.

## Terminology introduced

- **Frozen chart** — a Helm chart at a 3-digit version with no `-develop` suffix; stable and release-ready per the OpenG2P versioning policy.
- **`openg2p.org/add-to-rancher`** — a [`Chart.yaml`](https://github.com/OpenG2P/openg2p-spar-deployment/blob/1.0.0/charts/spar/Chart.yaml) annotation that flags a chart for automatic inclusion in the Rancher Apps catalogue.
- **`gh-pages` branch** — the branch of `openg2p-helm` that serves as the published Helm repository index.
- **`publish.sh`** — the script used to manually regenerate and publish the Helm repo index.

## Cross-references

- Social Registry deployment repository
- PBMS deployment repository
- SPAR deployment repository
- G2P Bridge deployment repository
- OpenG2P versioning policy (referenced as `versioning-policy.md`)
- Rancher UI installation guide for SPAR
- `openg2p-helm` GitHub repository

## Notes for synthesis

- The versioning relationship between Helm chart versions and Docker image versions is explicitly documented here: same major/minor but patch may drift. Entity pages for deployment repositories should capture this nuance rather than implying 1:1 version parity.
- The chart-splitting pattern (due to ETCD 1 MB limit) is an infrastructure constraint worth surfacing in any entity page that covers large multi-component charts, as it affects how charts are structured and consumed.
- The source references `versioning-policy.md` for the full frozen/non-frozen definition; that page should be ingested to complete the versioning picture.

## Links in the source

- [https://github.com/OpenG2P/openg2p-social-registry-deployment/](https://github.com/OpenG2P/openg2p-social-registry-deployment/)
- [https://github.com/OpenG2P/openg2p-pbms-deployment](https://github.com/OpenG2P/openg2p-pbms-deployment)
- [https://github.com/OpenG2P/openg2p-spar-deployment/](https://github.com/OpenG2P/openg2p-spar-deployment/)
- [https://github.com/OpenG2P/openg2p-g2p-bridge-deployment](https://github.com/OpenG2P/openg2p-g2p-bridge-deployment)
- [gh-pages](https://github.com/OpenG2P/openg2p-helm/tree/gh-pages)
- [here](https://github.com/OpenG2P/openg2p-deployment/blob/main/.github/workflows/push_trigger.yml)
- [https://github.com/OpenG2P/openg2p-helm](https://github.com/OpenG2P/openg2p-helm)
- [example](https://github.com/OpenG2P/openg2p-social-registry-deployment/tree/develop/charts/openg2p-social-registry)
