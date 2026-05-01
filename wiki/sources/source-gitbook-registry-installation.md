---
title: "Registry Installation"
type: source
slug: source-gitbook-registry-installation
sources: [gitbook/products/registry/registry/social-registry/deployment/registry-installation.md]
related: []
tags: [registry, deployment, kubernetes, helm, installation, odoo]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/deployment/registry-installation.md`, part of the OpenG2P Registry product documentation.

## Summary

This page provides step-by-step instructions for deploying the OpenG2P Registry and its associated components on a Kubernetes cluster using the Registry Helm chart. All components are installed in the same namespace. Two installation paths are described: via the Rancher UI (fully documented) and via the command line (marked TBD). Post-installation, the `base_registry` Odoo module must be activated. The page also covers accessing the deployed registry and fully tearing down the installation, including manual database and secret cleanup steps that Helm uninstall does not handle automatically.

## Key claims

- Registry is deployed on Kubernetes using a dedicated Helm chart (`openg2p` repository at `https://openg2p.github.io/openg2p-helm/rancher`).
- All Registry components are installed in the same Kubernetes namespace.
- Prerequisites include: completed infrastructure setup, environment installation with common resources, a domain name of the form `registry.<env>.<domain>` with SSL certificate, and Project Owner access on the OpenG2P namespace.
- Rancher UI installation requires adding the `openg2p` Helm repository, then installing the `OpenG2P Registry` chart with customised Helm options.
- Hostname configuration per app follows the pattern `<appname>.<base-hostname>`, where base hostname is the wildcard hostname set during Istio namespace setup.
- For production Kubernetes-hosted PostgreSQL, the hostname should be set to `host.docker.internal`; external PostgreSQL uses its domain or IP.
- Keycloak Base URL and OIDC Client details must be configured during installation; a Keycloak client must be created following a separate guide.
- The default Docker image for Registry is `openg2p/openg2p-social-registry-odoo-package:17.0-develop-social-registry`; this can be overridden in the Helm YAML.
- The `wait` Helm flag should be disabled at install time.
- Registry is accessed via `https://<registry domain name>/web/login?db=registry_db` — the `?db=registry_db` query parameter is a known issue (tracked as G2P-3299) that is pending a fix.
- `helm uninstall` does not delete the database or secrets; full teardown requires manually dropping `registry_db` and `registry_db_user` from Postgres, and also dropping the `mosip_kernel` database (`mosip_kernel` + `kerneluser`).
- If Helm is re-run while the database still exists, Odoo starts without reinitialising the database.
- Post-installation requires activating the `base_registry` module inside Odoo (steps marked TBD).
- CLI installation method is documented as TBD; required utilities listed are: `kubectl`, `istioctl`, `helm`, `jq`, `curl`, `wget`, `git`, `bash`, `envsubst`.

## Terminology introduced

- **base_registry** — the Odoo module that must be activated after Registry installation.
- **registry_db** — the PostgreSQL database name created for Registry.
- **registry_db_user** — the PostgreSQL role created for Registry.
- **mosip_kernel** / **kerneluser** — a secondary database and role provisioned alongside Registry, related to MOSIP Kernel integration.
- **base-hostname** — the wildcard hostname chosen during Istio namespace setup, used as the suffix for per-app hostnames.

## Cross-references

- Registry Helm chart (versioned page `registry-helm-chart-3.x.x.md`)
- Infrastructure setup guide (`deployment/deployment-instructions/infrastructure-setup.md`)
- Environment installation guide (`deployment/deployment-instructions/environment-installation.md`)
- Istio namespace setup (`deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/istio.md`)
- Keycloak Client Creation guide (`deployment/deployment-guide/keycloak/keycloak-client-creation.md`)
- Pulling Docker from private repository on Docker Hub guide
- MOSIP Kernel (implied by `mosip_kernel` database teardown step)
- Jira issue G2P-3299 (database query-parameter bug in registry access URL)

## Notes for synthesis

- The CLI installation path is entirely TBD; any entity page describing Registry deployment should note that only the Rancher UI path is currently documented.
- The post-installation Odoo module activation step (`base_registry`) is also marked TBD — no concrete steps are provided.
- The access URL requires an explicit `?db=registry_db` query parameter, which the source itself flags as a bug (G2P-3299); entity and deployment pages should not present this as the intended long-term interface.
- The teardown section reveals that Registry depends on a `mosip_kernel` database, but this dependency is not explained elsewhere in this document — synthesis should cross-reference MOSIP Kernel documentation to confirm the relationship.
- The source mixes Rancher-specific UI instructions with general Kubernetes/Helm concepts; entity pages should abstract away the Rancher specifics where possible.
