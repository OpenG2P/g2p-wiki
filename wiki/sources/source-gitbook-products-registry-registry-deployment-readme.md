---
title: 'Source: Registry Deployment README (GitBook)'
type: source
slug: source-gitbook-products-registry-registry-deployment-readme
sources:
  - gitbook/products/registry/registry/deployment/README.md
related:
  - concept-openg2p-deployment
  - entity-id-generator
  - entity-openg2p-deployment
  - entity-openg2p-helm
tags:
  - registry
  - deployment
  - kubernetes
  - helm
  - rancher
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 4c59f7b6ea23961cc50e46bc594b58a9d467abcc827a09267da88b492649861b
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/deployment'
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment/README.md` — the deployment overview for OpenG2P Registry on Kubernetes.

## Summary

OpenG2P Registry is deployed on Kubernetes using Helm charts, with the recommended path going through Rancher UI after infrastructure and environment setup. Deployment follows three ordered steps: infrastructure setup, environment creation, and then Registry installation via a Helm chart sourced from the `https://openg2p.github.io/openg2p-helm/rancher` repository. Chart versions follow a convention where three-digit versions are frozen releases and `-develop`-tagged versions are rolling. The only configuration variable typically requiring customisation is the ID Generator, where site-specific ID types may differ. Post-installation verification involves opening the Registry domain in a browser and completing an initial Keycloak admin password change.

## Key claims

- Registry is deployed on Kubernetes using Helm; the Rancher UI is the recommended installation interface.
- The Helm repository used is `https://openg2p.github.io/openg2p-helm/rancher`.
- Three-digit chart version strings denote frozen/stable releases; versions with a `-develop` suffix are moving/latest versions.
- Deployment prerequisites are: completed infrastructure setup, completed environment creation, and full admin rights to the cluster and Rancher UI.
- The recommended Helm release name for the installation is `registry`.
- The only variable that typically needs customisation during install is the **ID Generator** (to accommodate site-specific ID type configurations).
- Post-install verification is done by navigating to `registry.<domain>`, which presents a Keycloak login page; the default credentials are `admin`/`admin`, and the admin is immediately prompted to set a strong password.

## Terminology introduced

- **Frozen version** — a Helm chart version with a three-digit version string (e.g., `1.2.3`), indicating a stable, pinned release.
- **Moving version** — a Helm chart version suffixed with `-develop`, indicating a continuously updated, non-stable release.
- **ID Generator** — a configurable component within the Registry Helm chart that determines the ID types issued; varies per deployment site.

## Cross-references

- OpenG2P deployment model (referenced as `deployment/openg2p-deployment-model.md` — covers production-grade Kubernetes deployment architecture)
- Infrastructure setup (operations guide)
- Environment creation / multi-node environment setup (operations guide)
- Rancher (Kubernetes management UI used as the recommended deployment surface)
- Keycloak (identity provider that gates the Registry post-install login)
- OpenG2P Helm chart repository (`openg2p-helm`)

## Notes for synthesis

- The source is brief and procedural; it does not describe the internal architecture of the Registry, only how to install it.
- The reference to `deployment/openg2p-deployment-model.md` for deeper architecture context is worth following up in synthesis.
- The ID Generator customisation note implies multi-site or multi-country variation in ID types is expected — this is a meaningful signal for the entity page's deployment/configuration surface.
- Default Keycloak credentials (`admin`/`admin`) are noted as the initial login — relevant for security-posture documentation but not an architectural claim.
