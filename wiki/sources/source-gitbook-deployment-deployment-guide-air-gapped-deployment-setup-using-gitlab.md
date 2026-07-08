---
title: Air-gapped Deployment Setup Using Gitlab
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-air-gapped-deployment-setup-using-gitlab
sources:
  - >-
    gitbook/deployment/deployment-guide/air-gapped-deployment-setup-using-gitlab.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - air-gapped
  - gitlab
  - infrastructure
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: low
source_hash: 64d8d54dd3780c0c151515822bb88c4ede50b38fd5f9c0177e8735302be8752b
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/air-gapped-deployment-setup-using-gitlab
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/air-gapped-deployment-setup-using-gitlab.md`, part of the OpenG2P deployment guide series.

## Summary

This guide describes how to deploy OpenG2P infrastructure on air-gapped networks (no internet access at runtime) by hosting a local GitLab instance on the same network as the Kubernetes machines. GitLab serves as the internal mirror for code repositories, Helm charts, and Docker images. The guide assumes internet connectivity is available during initial setup only. Large portions of the document are marked TODO or WIP, making the coverage incomplete at the time of ingestion.

## Key claims

- An air-gapped OpenG2P deployment requires a dedicated GitLab instance co-located on the same network as the Kubernetes cluster nodes.
- The GitLab host must run Ubuntu Server with TCP ports 22, 80, 443, and 5000 open on its firewall.
- GitLab Community Edition (`gitlab-ce`) is the recommended variant; the guide references the omnibus installation method.
- GitLab should be integrated with Keycloak via OIDC so that all logins go through Keycloak exclusively.
- Prometheus monitoring exporters, SMTP, and Postfix should be disabled on the GitLab instance for this deployment pattern.
- HTTPS with manually-managed certificates (copied from the Nginx machine) is the preferred SSL approach.
- GitLab acts as the internal Docker registry (port 5000) in addition to hosting git repositories and Helm charts.
- Internet connectivity is not required once installation and initial setup are complete.

## Terminology introduced

- **Air-gapped deployment** — an OpenG2P deployment where all components run without accessing the internet after initial setup.
- **gitlab-ce** — GitLab Community Edition, used in place of the Enterprise Edition for this pattern.

## Cross-references

- Keycloak (client creation and OIDC auth provider configuration)
- Nginx (as the source of SSL certificates copied to the GitLab host)
- Kubernetes (the cluster whose nodes share the network with the GitLab host)
- Helm charts (hosted on the internal GitLab instance)

## Notes for synthesis

- Multiple sections are explicitly marked TODO or WIP: GitLab configuration details, Keycloak integration elaboration, Gitlab Repositories and Docker Repo setup, and Backup setup. The source is a skeleton guide, not a completed one — treat all claims as directional, not authoritative.
- Machine configuration for the GitLab host is listed as TBD.
- The guide does not specify which OpenG2P modules or versions are in scope for air-gapped deployment.
- Confidence is set to `low` due to the high proportion of incomplete sections.
