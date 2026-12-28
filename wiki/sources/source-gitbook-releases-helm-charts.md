---
title: Helm Charts — OpenG2P Release Docs
type: source
slug: source-gitbook-releases-helm-charts
sources:
  - gitbook/releases/helm-charts.md
related: []
tags:
  - helm
  - deployment
  - kubernetes
  - release
  - infrastructure
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: ba639d179dc0d9c644c515f267b2cdfc485de3240a0e22cf94d06b1c19ab8f6a
source_urls:
  - 'https://docs.openg2p.org/operations/deployment/helm-charts'
---
## Origin

GitBook documentation page at `gitbook/releases/helm-charts.md` in the OpenG2P documentation repository, covering Helm chart locations, publishing procedures, versioning policy, and Rancher integration.

## Summary

OpenG2P provides Helm charts for all its components for Kubernetes deployment. Each major product (Social Registry, PBMS, SPAR, G2P Bridge) has its own dedicated deployment repository. All charts are published to a central public Helm repository at `openg2p.github.io/openg2p-helm`, maintained via GitHub Actions from the `openg2p-helm` repo's `gh-pages` branch. Charts can also be made available in Rancher Apps by adding a specific annotation to [`Chart.yaml`](https://github.com/OpenG2P/openg2p-spar-deployment/blob/1.0.0/charts/spar/Chart.yaml). Helm chart versioning follows a three-digit scheme that may diverge from the Docker image version inside the chart; frozen charts use a plain version number while non-frozen (development) charts carry a `-develop` suffix. Large charts are split into parts to work around a 1 MB Kubernetes ETCD secrets size limit.

## Key claims

- Helm chart source code is split across product-specific deployment repositories: `openg2p-social-registry-deployment`, `openg2p-pbms-deployment`, `openg2p-spar-deployment`, and `openg2p-g2p-bridge-deployment`.
- All charts are published to `https://openg2p.github.io/openg2p-helm`, which is served from the `gh-pages` branch of the `openg2p-helm` GitHub repository.
- Automatic publishing is triggered by a GitHub Actions workflow at `openg2p-deployment/.github/workflows/push_trigger.yml`.
- Manual publishing involves running `helm package`, copying `.tgz` files to the `openg2p-helm` gh-pages root, and running `publish.sh`.
- Charts are made available in Rancher Apps by adding the annotation `openg2p.org/add-to-rancher: ""` to [`Chart.yaml`](https://github.com/OpenG2P/openg2p-spar-deployment/blob/1.0.0/charts/spar/Chart.yaml).
- Rancher manual publishing requires placing the chart zip in a `/rancher` folder and running `helm repo index --url ../ . --merge index.yaml`.
- If Rancher chart annotations specify a fixed name and namespace, only one instance can be installed; further installs act as upgrades (like the Monitoring app).
- The Helm chart version is defined by the `version` field in [`Chart.yaml`](https://github.com/OpenG2P/openg2p-spar-deployment/blob/1.0.0/charts/spar/Chart.yaml) and **may not match** the Docker image version inside the chart; major and minor versions are generally aligned.
- A three-digit version (e.g., `1.4.2`) indicates a frozen chart; `-develop` suffix indicates a non-frozen chart.
- `1.4.0-develop` = non-frozen chart on the 1.4 branch; `0.0.0-develop` = non-frozen chart on the `develop` branch.
- Charts are split into parts to stay within the 1 MB Kubernetes ETCD secrets limit imposed by Helm.

## Terminology introduced

- **Frozen chart** — a Helm chart with a plain three-digit version (e.g., `1.4.0`), indicating a stable, versioned release per OpenG2P's versioning policy.
- **Non-frozen chart** — a chart with a `-develop` version suffix, representing a development or pre-release state.
- **`openg2p.org/add-to-rancher` annotation** — a custom Chart.yaml annotation that triggers automatic inclusion of the chart in the Rancher Apps catalogue.
- **`gh-pages` branch** — the branch of `openg2p-helm` that serves as the published Helm chart repository.

## Cross-references

- Social Registry (product and deployment repository)
- PBMS (product and deployment repository)
- SPAR (product and deployment repository)
- G2P Bridge (product and deployment repository)
- Versioning policy (referenced as a sibling document `versioning-policy.md`)
- Rancher UI installation guide (referenced for SPAR deployment)
- Kubernetes ETCD secrets size limitation (upstream constraint)

## Notes for synthesis

- The chart split due to ETCD size limits is an operational constraint worth surfacing in entity deployment-shape sections for large products.
- Chart version divergence from Docker image version is a subtle operational detail that could cause confusion during upgrades — worth noting in deployment entity pages.
- The `openg2p-helm` repo's `gh-pages` branch is the single point of distribution for all charts; any entity page describing deployment should reference this central repo rather than individual deployment repos for the published artefact.
- No version numbers or chart listings are given here — the source is procedural/structural rather than a versioned release manifest.

## Links in the source

- [https://github.com/OpenG2P/openg2p-social-registry-deployment/](https://github.com/OpenG2P/openg2p-social-registry-deployment/)
- [https://github.com/OpenG2P/openg2p-pbms-deployment](https://github.com/OpenG2P/openg2p-pbms-deployment)
- [https://github.com/OpenG2P/openg2p-spar-deployment/](https://github.com/OpenG2P/openg2p-spar-deployment/)
- [https://github.com/OpenG2P/openg2p-g2p-bridge-deployment](https://github.com/OpenG2P/openg2p-g2p-bridge-deployment)
- [gh-pages](https://github.com/OpenG2P/openg2p-helm/tree/gh-pages)
- [here](https://github.com/OpenG2P/openg2p-deployment/blob/main/.github/workflows/push_trigger.yml)
- [https://github.com/OpenG2P/openg2p-helm](https://github.com/OpenG2P/openg2p-helm)
- [example](https://github.com/OpenG2P/openg2p-social-registry-deployment/tree/develop/charts/openg2p-social-registry)
