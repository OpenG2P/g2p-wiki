---
title: Air-Gapped Deployment Setup Using GitLab
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-air-gapped-deployment-setup-using-gitlab
sources:
  - >-
    gitbook/deployment/deployment-guide/air-gapped-deployment-setup-using-gitlab.md
related: []
tags:
  - deployment
  - air-gapped
  - gitlab
  - infrastructure
  - keycloak
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: low
source_hash: 64d8d54dd3780c0c151515822bb88c4ede50b38fd5f9c0177e8735302be8752b
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/air-gapped-deployment-setup-using-gitlab
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/air-gapped-deployment-setup-using-gitlab.md`, part of the OpenG2P deployment guide series.

## Summary

This guide describes how to deploy OpenG2P infrastructure on air-gapped networks — environments where components run without internet access — using a self-hosted GitLab instance. GitLab serves as an internal host for code repositories, Helm charts, and Docker images required by OpenG2P modules. Internet connectivity is needed only during initial installation and setup; once complete, the environment operates fully offline. The guide covers GitLab installation (using the omnibus package, preferring the community edition), configuration steps (hostname, Docker registry, HTTPS, disabling SMTP/Postfix/Prometheus), and Keycloak OIDC integration for authentication. Several sections are explicitly marked as TODO and incomplete.

## Key claims

- A GitLab instance must be deployed on a machine residing on the same network as the Kubernetes nodes.
- The GitLab machine requires Ubuntu Server OS with TCP ports 22, 80, 443, and 5000 open on its firewall.
- GitLab hosts code repositories, Helm charts, and Docker images to support air-gapped OpenG2P module operation.
- The guide recommends `gitlab-ce` (community edition) over `gitlab-ee` (enterprise edition).
- GitLab SSL should use manually copied certificates from the Nginx machine.
- SMTP, Postfix, and Prometheus monitoring exporters should be disabled on the GitLab instance.
- Keycloak is integrated as the sole OIDC authentication provider for GitLab; all logins go through Keycloak after configuration.
- Internet access is only required during the initial installation and setup phase.

## Terminology introduced

- **Air-gapped network** — a network environment where OpenG2P components run without any internet access post-setup.
- **gitlab-ce** — GitLab Community Edition, the open-source variant recommended for this setup.
- **gitlab-ee** — GitLab Enterprise Edition, the commercial variant (not recommended here unless licensing allows).

## Cross-references

- Keycloak (identity provider used for GitLab SSO via OIDC)
- Keycloak client creation guide (referenced as a prerequisite step for GitLab auth integration)
- Nginx (referenced as the source of SSL certificates to be copied to GitLab)
- Kubernetes (the K8s cluster that GitLab supports in an air-gapped topology)
- OpenG2P modules (the workloads whose Docker images and Helm charts are hosted on this GitLab instance)

## Notes for synthesis

- The document is largely incomplete: the sections "Gitlab Repositories and Docker Repo setup" and "Setup Backup for Gitlab" are entirely TODO stubs with no content.
- Several configuration steps under "Gitlab Installation" are also marked TODO (e.g., disabling specific configurations).
- The Keycloak integration steps lack detail (user creation, user linking, and OIDC provider configuration are all marked TODO).
- Machine hardware configuration for the GitLab host is listed as TBD.
- Confidence is set to `low` due to the high proportion of incomplete/stub content; synthesis passes should treat this as an incomplete draft and not infer details not present in the source.
