---
title: PBMS Deployment Instructions
type: source
slug: source-gitbook-pbms-deployment-deployment-instructions
sources:
  - gitbook/pbms/deployment/deployment-instructions.md
related:
  - entity-commons
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-pbms
tags:
  - pbms
  - deployment
  - kubernetes
  - helm
  - installation
  - infrastructure
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 63f9568a5849ecbdcdb5d5d86504bbbdccd41707e4dd67852a10d19ca8036349
source_urls:
  - https://docs.openg2p.org/products/pbms/deployment/deployment-instructions
---
## Origin

GitBook page at `gitbook/pbms/deployment/deployment-instructions.md` — the official PBMS installation guide for Kubernetes-based deployments.

## Summary

The document describes how to install PBMS on a Kubernetes cluster using the OpenG2P PBMS Helm chart (`openg2p-pbms`), covering two installation paths: via the Rancher UI and via CLI. All PBMS components are deployed into a single Kubernetes namespace; Minio and Keycloak can be skipped if already present from an OpenG2P Commons deployment. Post-installation steps require activating PBMS modules inside Odoo, validating Redis and Minio connectivity, and confirming database migrations ran cleanly. Teardown requires manual steps beyond `helm uninstall` — the database and secrets are intentionally left in place and must be dropped explicitly.

## Key claims

- PBMS is deployed on Kubernetes via a Helm chart named `openg2p-pbms`, sourced from the repository at `https://openg2p.github.io/openg2p-helm/rancher`.
- All PBMS components are installed in the same Kubernetes namespace.
- Minio Object Store and Keycloak can be skipped if already deployed via OpenG2P Commons.
- The Helm chart expects two separate PostgreSQL database configurations: one for Registry (`global.registryDB*`) and one for PBMS (`global.pbmsDB*`).
- External service dependencies at install time are: PostgreSQL, Keycloak (OIDC), Redis, and Minio.
- Odoo is the application layer for PBMS; after Helm install, PBMS modules ("OpenG2P PBMS Core", "OpenG2P PBMS Background Tasks", etc.) must be activated under Odoo's Apps interface.
- Demo or seed data can be loaded with `odoo -i g2p_pbms_demo`.
- `helm uninstall` does not delete the database or secrets; a full teardown requires manually dropping `pbms_db` and `pbms_db_user` from PostgreSQL and deleting the PBMS secret from the namespace.
- Istio VirtualService routing is supported; `istio.virtualservice.host` is a values-file key when Istio is enabled.
- The "Wait flag" in Helm should be disabled during install via Rancher UI.

## Terminology introduced

- **PBMS** — the program beneficiary management system being deployed; the acronym is used throughout but not expanded in this document.
- **OpenG2P Commons** — a shared Helm deployment that can pre-provision Minio and Keycloak, making those components optional for PBMS install.
- `openg2p-pbms` — the Helm chart name and conventional release name for a PBMS installation.
- `g2p_pbms_demo` — the Odoo module identifier for loading PBMS demo/seed data.
- **Helmbox** — Rancher's term for the Helm values configuration screen shown during chart installation.

## Cross-references

- OpenG2P Commons (shared infrastructure layer providing Minio and Keycloak)
- Keycloak (OIDC provider; PBMS requires a client ID and secret configured here)
- Minio Object Store (object storage dependency)
- PostgreSQL (database backend; separate DB instances for Registry and PBMS)
- Redis (used by Celery workers; validated post-install)
- Odoo (application framework that hosts PBMS modules)
- Social Registry (implied by the separate `registryDB` configuration block)
- PBMS GitHub repository at `github.com/OpenG2P/pbms`
- Rancher (Kubernetes management UI used in the GUI installation path)
- Istio (service mesh; VirtualService routing configurable in values)

## Notes for synthesis

- The document never expands "PBMS" — synthesis should confirm the full name from other sources before asserting it as canonical.
- The presence of a distinct `registryDB` configuration block alongside `pbmsDB` implies PBMS co-deploys with or directly integrates the Social Registry database. This relationship is worth clarifying in entity pages for both PBMS and the Social Registry.
- The OpenG2P Commons reference points to `../../operations/deployment/_archive/deployment-instructions/`, an `_archive` path — that source may be stale or superseded; synthesis should not treat it as a live reference.
- Odoo's role as the application framework is implied rather than stated; entity synthesis for PBMS should make this explicit.

## Links in the source

- [OpenG2P PBMS repository](https://github.com/OpenG2P/pbms)
- [OpenG2P/pbms.git](https://github.com/OpenG2P/pbms.git)
