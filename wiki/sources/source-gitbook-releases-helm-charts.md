---
title: Helm Charts — OpenG2P Release Reference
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
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 13c68c88b4ef31738a9bfa781901405a05d9da89c90f0f7f1976196d1c0960fc
source_urls:
  - 'https://docs.openg2p.org/latest/releases/helm-charts'
---
## Origin

GitBook page at `gitbook/releases/helm-charts.md` in the OpenG2P documentation repo, under the Releases section.

## Summary

OpenG2P provides Helm charts for all its components to support Kubernetes deployments. Chart source code is maintained per-module in dedicated deployment repositories (Social Registry, PBMS, SPAR, G2P Bridge). All published charts land on a shared public Helm repository at `openg2p.github.io/openg2p-helm`, driven by a GitHub Actions workflow on the `openg2p-deployment` repo; manual publishing is also documented. Charts can additionally be made available as Rancher Apps via a `Chart.yaml` annotation (`openg2p.org/add-to-rancher: ""`). A 3-digit version number (e.g. `1.4.2`) means the chart is frozen; a `-develop` suffix means it is not frozen. Chart versions do not necessarily match Docker image versions inside the chart. A known 1 MB Kubernetes ETCD secret size limit has forced some large charts to be split into parts.

## Key claims

- Helm charts for all OpenG2P components are published to `https://openg2p.github.io/openg2p-helm` from the `gh-pages` branch of the `openg2p-helm` GitHub repository.
- Chart source repositories are per-module: Social Registry → `openg2p-social-registry-deployment`, PBMS → `openg2p-pbms-deployment`, SPAR → `openg2p-spar-deployment`, G2P Bridge → `openg2p-g2p-bridge-deployment`.
- Automatic publishing is triggered via a GitHub Actions workflow in `openg2p-deployment/.github/workflows/push_trigger.yml`.
- A chart is considered "frozen" when it carries a 3-digit version (e.g. `1.4.0`); non-frozen charts carry a `-develop` suffix (e.g. `1.4.0-develop` or `0.0.0-develop`).
- The Helm chart version MAY NOT match the Docker image version bundled inside the chart; major and minor versions are generally aligned, but the chart version may advance ahead due to dependency or fix changes.
- Charts can be integrated into Rancher Apps by adding the annotation `openg2p.org/add-to-rancher: ""` to `Chart.yaml`; manual Rancher publishing uses a `/rancher` folder with a separate `index.yaml`.
- Some charts are intentionally split into parts to work around the 1 MB Kubernetes ETCD secret size limit on Helm releases.

## Terminology introduced

- **Frozen chart** — a Helm chart with a 3-digit version (no `-develop` suffix), treated as immutable/released.
- **`openg2p.org/add-to-rancher` annotation** — a `Chart.yaml` annotation that triggers automatic inclusion of the chart in the Rancher Apps catalogue.
- **`gh-pages` branch** — the branch of `openg2p-helm` that serves as the published Helm repository index.

## Cross-references

- Social Registry deployment repository
- PBMS deployment repository
- SPAR deployment repository
- G2P Bridge deployment repository
- `openg2p-helm` GitHub repository (chart publishing host)
- `openg2p-deployment` GitHub repository (GitHub Actions publishing workflow)
- Rancher UI / Rancher Apps catalogue integration
- OpenG2P versioning documentation (`operations/deployment/_archive/versioning.md`)

## Notes for synthesis

- The source cross-references Social Registry under `_archive/social-registry/`, suggesting the Social Registry module may be archived or reorganised; entity pages for Social Registry should note this.
- The Helm chart size split is driven purely by an infrastructure constraint (1 MB ETCD secret limit), not by architectural intent — entity pages covering PBMS or Social Registry deployment should flag this if their charts are affected.
- No specific list of which charts are split is provided; that detail would need to be found in the individual deployment repos.
