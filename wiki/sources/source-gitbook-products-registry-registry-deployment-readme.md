---
title: Registry Deployment (README)
type: source
slug: source-gitbook-products-registry-registry-deployment-readme
sources:
  - gitbook/products/registry/registry/deployment/README.md
related: []
tags:
  - registry
  - deployment
  - kubernetes
  - helm
  - rancher
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 251773d1884c4530284c06b8f275a213037f20d53fccc3e3a5c8335f22222550
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment/README.md`, describing how to deploy OpenG2P Registry on Kubernetes using Helm charts via Rancher.

## Summary

The OpenG2P Registry is deployed on Kubernetes infrastructure using Helm charts, accessed through the Rancher UI. Deployment follows three sequential phases: infrastructure setup, environment creation, and Registry installation. The installation itself is performed from the Rancher console by adding the OpenG2P Helm repository, selecting the Registry chart and version, and accepting default configuration except for the ID Generator section. Post-install validation confirms the deployment is live by opening the registry domain and completing the Keycloak initial login and password change.

## Key claims

- The Registry runs on Kubernetes, described as providing production-grade deployment with security, access control, and operational features.
- Deployment has three phases: infrastructure deployment, environment creation, and Registry installation.
- Registry installation is done through the Rancher UI after infrastructure and environment are up.
- The Helm repository used is `https://openg2p.github.io/openg2p-helm/rancher`.
- Chart versions with three digits (e.g., `1.2.3`) are frozen releases; versions with a `-develop` tag are moving/rolling versions.
- During installation, the recommended app name is `registry`.
- The only configuration typically requiring change is the **ID Generator** section, where ID types may differ per deployment.
- Post-install verification involves opening `registry.<your-domain>`, which should present a Keycloak login page; default credentials are `admin`/`admin`, and the admin must set a new strong password on first login.

## Terminology introduced

- **Frozen versions** — Helm chart versions with three-digit version numbers; represent stable, pinned releases.
- **Moving versions** — Helm chart versions tagged with `-develop`; represent actively updated, non-pinned releases.
- **ID Generator** — A configuration section within the Registry Helm chart where ID types for the deployment are specified.

## Cross-references

- Kubernetes infrastructure deployment (referenced as a prerequisite step)
- Rancher UI (used to install and manage the Registry chart)
- OpenG2P Helm repository (`openg2p.github.io/openg2p-helm/rancher`)
- Keycloak (used as the authentication/login layer for the Registry)
- OpenG2P deployment architecture concepts (linked from the source but content not included here)

## Notes for synthesis

- The source references a deployment architecture page (`../../../../deployment/concepts/`) and infrastructure/environment instruction pages that are not included in this content; entity synthesis should pull those separately.
- No specific Kubernetes resource counts, resource requirements, or replica configurations are given here.
- The source assumes Rancher is already running as the cluster management layer; no detail is given on Rancher installation itself.
