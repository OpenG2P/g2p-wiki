---
title: Pulling Docker from Private Repository on Docker Hub
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-pulling-docker-from-private-repository-on-docker-hub
sources:
  - >-
    gitbook/deployment/deployment-guide/pulling-docker-from-private-repository-on-docker-hub.md
related: []
tags:
  - deployment
  - docker
  - helm
  - kubernetes
  - registry
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 25d8bfbf19d81cd018779ced7b7f32a3f009e47ce4bd9466e62ec90972db9683
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/pulling-docker-from-private-repository-on-docker-hub
---
## Origin

GitBook deployment guide page at `gitbook/deployment/deployment-guide/pulling-docker-from-private-repository-on-docker-hub.md`.

## Summary

This guide explains how to pull Docker images hosted as private repositories on Docker Hub when deploying OpenG2P components via Helm. It covers two steps: creating a Docker Hub registry secret in the Kubernetes namespace using Rancher, and referencing that secret in the Helm YAML values. The guide specifically notes that a Docker Hub user access token (not the account password) must be used for the secret's password field.

## Key claims

- To use a private Docker Hub repository, a Kubernetes registry secret must first be created in the target namespace via Rancher (Secrets → Create → Registry → DockerHub).
- The secret requires a name, Docker Hub username, and a user access token — the original account password must NOT be used.
- When deploying with Helm, the `image` section must include `pullPolicy`, `repository`, `tag`, and `pullSecrets` fields, where `pullSecrets` references the name of the created secret.
- The repository path follows the pattern `openg2p/<your docker repository name>`.

## Terminology introduced

- **pullSecrets** — Helm `image` field that references the name of the Kubernetes registry secret used to authenticate Docker Hub pulls.
- **User access token** — Docker Hub credential used in place of the account password when creating registry secrets.

## Cross-references

- Rancher (Kubernetes management platform used to create namespace secrets)
- Docker Hub (private container registry hosting OpenG2P Docker images)
- Helm (deployment tool used to deploy OpenG2P components)

## Notes for synthesis

None. The source is brief and unambiguous, covering a single narrow operational procedure with no contradictions.
