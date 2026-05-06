---
title: Registry Deployment README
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
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 251773d1884c4530284c06b8f275a213037f20d53fccc3e3a5c8335f22222550
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/deployment'
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment/README.md`, part of the OpenG2P Registry product documentation.

## Summary

This source describes how to deploy the OpenG2P Registry on Kubernetes using Helm charts via the Rancher UI. Deployment follows three sequential steps: infrastructure setup, environment creation, and Registry installation. Installation is performed through Rancher's Apps and Charts interface using the Helm chart repository at `https://openg2p.github.io/openg2p-helm/rancher`. The only configuration variable typically requiring customisation is the ID Generator, where ID types may differ per deployment. Post-install verification involves opening the registry domain URL and completing an initial Keycloak admin password change.

## Key claims

- The Registry runs on Kubernetes and is described as providing production-grade deployment with security and access control.
- Three-step deployment sequence: infrastructure deployment, environment creation, then Registry installation.
- Recommended installation path is via Rancher UI, not direct `helm install`.
- Helm chart repository URL: `https://openg2p.github.io/openg2p-helm/rancher`.
- Chart versioning convention: three-digit versions are frozen/stable; versions with a `-develop` tag are moving/unstable.
- The recommended Helm release name for the installation is `registry`.
- Default post-install URL pattern: `registry.<your-domain>`.
- Initial Keycloak login uses `admin`/`admin` credentials and forces a password change on first login.
- The only variable typically requiring change during install is the ID Generator configuration.

## Terminology introduced

- **ID Generator** — a configurable component within the Registry Helm chart whose ID types may vary per deployment; singled out as the primary customisation point during installation.
- **Frozen versions** — three-digit Helm chart versions representing stable, pinned releases.
- **Moving versions** — chart versions suffixed with `-develop`, representing continuously updated builds.

## Cross-references

- OpenG2P deployment architecture concepts (referenced via relative link to `deployment/concepts/`)
- Infrastructure setup guide (`deployment/deployment-instructions/infrastructure-setup.md`)
- Environment installation guide (`deployment/deployment-instructions/environment-installation.md`)
- Rancher UI (external — cluster management tool used for installation)
- Keycloak (identity provider; surfaced at post-install verification step)
- OpenG2P Helm chart repository (`openg2p.github.io/openg2p-helm`)

## Notes for synthesis

- The source is a high-level procedural overview; it links to separate pages for infrastructure and environment steps but does not reproduce their content. Entity pages for the Registry should link to those sibling deployment pages for fuller coverage.
- No Helm values file or `values.yaml` excerpt is included; the only documented customisation point is ID Generator. A synthesis pass covering the actual Helm chart would need to consult the chart source for the full configuration surface.
- The post-install check uses HTTP browser access, not a health-check API or CLI command — no programmatic readiness probe is documented here.
