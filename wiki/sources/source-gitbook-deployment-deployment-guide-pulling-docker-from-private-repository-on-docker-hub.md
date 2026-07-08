---
title: Pulling Docker from Private Repository on Docker Hub
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-pulling-docker-from-private-repository-on-docker-hub
sources:
  - >-
    gitbook/deployment/deployment-guide/pulling-docker-from-private-repository-on-docker-hub.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - docker
  - helm
  - kubernetes
  - secrets
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 25d8bfbf19d81cd018779ced7b7f32a3f009e47ce4bd9466e62ec90972db9683
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/pulling-docker-from-private-repository-on-docker-hub
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/pulling-docker-from-private-repository-on-docker-hub.md`, part of the OpenG2P deployment guide.

## Summary

This source describes the two-step process for deploying OpenG2P services whose Docker images are hosted in a private Docker Hub repository. First, a Kubernetes registry secret is created in the target namespace (via Rancher UI) using a Docker Hub access token rather than the account password. Second, the Helm values YAML is extended with `image.pullSecrets` referencing that secret, along with the repository path and tag.

## Key claims

- Private Docker Hub images require a Kubernetes registry secret in the deployment namespace before Helm can pull them.
- The secret must use a Docker Hub user access token, not the account password.
- The secret is created via Rancher: Secrets → Create → Registry → DockerHub, with an arbitrary name, Docker Hub username, and the access token as password.
- Helm values must include `image.pullPolicy`, `image.repository` (under `openg2p/<repo>`), `image.tag`, and `image.pullSecrets` pointing to the secret name.

## Terminology introduced

- **pullSecrets** — Helm/Kubernetes field that references a registry secret enabling pulls from private repositories.
- **User access token** — Docker Hub authentication credential used in place of the account password for secret creation.

## Cross-references

- Rancher (Kubernetes management UI used to create the registry secret)
- Docker Hub (image registry hosting private OpenG2P images)
- Helm (deployment tool consuming the pullSecrets configuration)

## Notes for synthesis

The guide is procedural and narrowly scoped. It does not specify which OpenG2P modules use private repositories vs public ones, nor does it explain when a deployment would require private images. The Rancher-specific steps may not apply to non-Rancher Kubernetes setups.
