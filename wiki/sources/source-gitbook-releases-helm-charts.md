---
title: Helm Charts — OpenG2P Releases
type: source
slug: source-gitbook-releases-helm-charts
sources:
  - gitbook/releases/helm-charts.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-pbms
  - entity-spar
tags:
  - helm
  - kubernetes
  - deployment
  - releases
  - rancher
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 7c6fdd77ec086892fa4ead6c415dc45f8e419f74c564270e49a0dd478a504e5e
source_urls:
  - 'https://docs.openg2p.org/latest/releases/helm-charts'
---
## Origin

GitBook documentation page at `gitbook/releases/helm-charts.md`, part of the OpenG2P releases section.

## Summary

OpenG2P provides Helm charts for all its components to support Kubernetes-based deployment. Each major module (Social Registry, PBMS, SPAR, G2P Bridge) has a dedicated deployment repository containing its charts. All charts are published to a central public Helm repository at `openg2p.github.io/openg2p-helm`, with automated publishing via GitHub Actions and optional integration with Rancher Apps UI. Chart versioning follows a three-digit scheme that is independent of the Docker image version inside the chart, though major and minor versions typically align. Charts marked with `-develop` suffix are non-frozen; three-digit versions without a suffix are considered frozen/stable.

## Key claims

- Helm charts for Social Registry live at `github.com/OpenG2P/openg2p-social-registry-deployment`.
- Helm charts for PBMS live at `github.com/OpenG2P/openg2p-pbms-deployment`.
- Helm charts for SPAR live at `github.com/OpenG2P/openg2p-spar-deployment`.
- Helm charts for G2P Bridge live at `github.com/OpenG2P/openg2p-g2p-bridge-deployment`.
- All charts are published to the central repo `github.com/OpenG2P/openg2p-helm` on the `gh-pages` branch.
- Automated publishing is triggered via GitHub Actions defined in `openg2p-deployment/.github/workflows/push_trigger.yml`.
- Charts can be integrated into Rancher Apps by adding the annotation `openg2p.org/add-to-rancher: ""` to `Chart.yaml`.
- Helm chart version (in `Chart.yaml` `version` field) may differ from the Docker image version inside the chart; major and minor versions generally match.
- A three-digit chart version (e.g., `1.4.2`) is considered "frozen"; `-develop` suffix indicates a non-frozen chart.
- Large charts are split into parts to work around Kubernetes ETCD's 1 MB secret size limit.
- Manual publishing to Rancher requires copying chart zips to the `/rancher` folder of the `openg2p-helm` repo and running `helm repo index`.

## Terminology introduced

- **Frozen version** — a Helm chart version with a three-digit version string and no `-develop` suffix; treated as stable and immutable.
- **`-develop` tag** — suffix on chart versions indicating a non-frozen, in-development chart (e.g., `1.4.0-develop`, `0.0.0-develop`).
- **Rancher Apps** — Rancher UI catalogue integration for installing OpenG2P components via a graphical interface.
- **`openg2p.org/add-to-rancher`** — Chart.yaml annotation that triggers automatic inclusion of a chart in the Rancher catalogue.

## Cross-references

- Social Registry deployment repository
- PBMS deployment repository
- SPAR deployment repository
- G2P Bridge deployment repository
- openg2p-helm central chart repository
- Rancher UI / Rancher Apps
- OpenG2P versioning guide (`releases/versioning.md`)

## Notes for synthesis

- The chart version / Docker version decoupling is a subtle but important operational detail — operators upgrading a chart may not be getting a new app version and vice versa. Worth capturing in any entity page that covers deployment shape.
- The ETCD 1 MB secret limit and the resulting chart-splitting pattern is a non-obvious infrastructure constraint worth surfacing in deployment-related entity pages.
- The Social Registry link in the source table points to an `_Archive` path (`../products/registry/registry/_archive/social-registry/`), suggesting the Social Registry docs may have moved or been archived — worth flagging for the synthesis pass covering registry entities.
