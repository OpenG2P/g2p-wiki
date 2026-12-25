---
title: 'Registry Platform: Deployment'
type: source
slug: source-gitbook-products-registry-registry-deployment-readme
sources:
  - gitbook/products/registry/registry/deployment/README.md
related: []
tags:
  - registry
  - deployment
  - helm
  - kubernetes
  - infrastructure
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 0b1fade0850216b74746062d636e739523b80c8cbdefba2d2b782eef701fd2d5
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/deployment'
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment/README.md`, derived from the `OpenG2P/registry-platform` GitHub repository (`helm/openg2p-registry`).

## Summary

This document describes how an OpenG2P registry is deployed. A single Helm chart, `openg2p-registry`, can deploy any registry variant: installed with no overlay it runs the reference registry; domain-specific registries (Farmer, Crop Sown, etc.) wrap it in thin overlay charts that pin the platform as a dependency. Nine Docker images published to Docker Hub under `openg2p/` cover the API services, Celery workers, database seeding, UIs, and sanity testing. Hostnames follow a consistent naming convention (`<release>.<base-domain>` for portals, `<release>-<api>-api.<base-domain>` for APIs). A set of Kubernetes Jobs — some running immediately at install and some as ordered Helm hooks — creates databases, configures Keycloak, seeds metadata, registers the registry in external services (IAM, eSignet, Inji Certify), and runs sanity tests. A successful install requires both Helm status `deployed` and all Jobs showing 1/1 completions.

## Key claims

- There is exactly one Helm chart (`openg2p-registry`, in `registry-platform/helm/openg2p-registry`) published to `openg2p.github.io/openg2p-helm`; there are no per-registry template copies.
- Domain registry charts are thin wrappers that declare `openg2p-registry` as a pinned dependency with alias `registry` and supply a values overlay; they add templates only for things the platform has no concept of (e.g., their own dashboards).
- Platform settings in a domain chart values file sit under `registry.*`; shared settings sit under `global.*`.
- Rancher form (`questions.yaml`) for a domain registry is generated at CI packaging time by inheriting the pinned platform chart's questions, prefixing them with `registry.`, and appending the wrapper's own `questions.own.yaml`; a domain chart never drops a platform question.
- The platform version is pinned in two places — `RP_VERSION` in each Dockerfile and the `openg2p-registry` dependency version in `Chart.yaml` — and they must stay in lockstep; a CI check (`test/test_rp_pin_lockstep.py`) fails the build if they drift.
- Multiple domain registries can share a namespace because collision-prone names (Keycloak staff client, keymanager app-id, AWE callback secret) are derived from the Helm release name.
- Nine Docker images are published under `openg2p/` on Docker Hub: `openg2p-registry-staff-api`, `openg2p-registry-partner-api`, `openg2p-registry-bene-api`, `openg2p-registry-celery`, `openg2p-registry-db-seed`, `openg2p-registry-staff-ui`, `openg2p-registry-agent-portal-api`, `openg2p-registry-agent-ui`, and `openg2p-registry-sanity-tests`.
- API/Celery images install platform packages from the `registry-platform` repo's own working tree; only `openg2p-fastapi-common` and `iam-service` are pulled by external git ref.
- Hostname convention: `<release>.<base-domain>` for the staff portal; `<release>-<api>-api.<base-domain>` for each API service. A wildcard `*.<base-domain>` certificate covers all API hostnames.
- The staff portal server calls the staff API inside the cluster (`http://<release>-staff-portal-api`), not via its external hostname.
- There is a known hostname migration path: versions before the current convention used a prefix pattern (`staff-<release>…`); upgrading past that point requires updating external callers (e.g., Composite's Farmer/Crop Sown Registry Search URLs) by hand, and approvals in progress at upgrade time will have stale callback URLs pointing to the old hostname.
- Fourteen Kubernetes Jobs are defined (one of which is a CronJob): some run immediately at install (`postgres-init`, `idgen-pg-init`, `connector-postgres-init`, `keycloak-init`, `iam-register`), others run as ordered Helm hooks (`db-seed` at weight 10, `registrant-auth-bootstrap` at 15, `agent-vc-register` at 16, `activity-samples` at 20, `sanity` at 25, `bulk-sample` at 40, `reporting-views` at 45, `dashboards` at 50), and `reporting-views-refresh` runs hourly as a CronJob.
- Helm marks a release `deployed` once resources are applied and hooks finish within the timeout — a regular Job (e.g., `iam-register`) can still be failing at that point; "Deployed" alone is insufficient to confirm a working install.
- The recommended Rancher timeout for a first install is 1200 seconds (the default 600 is often too short).
- The National Social Registry (NSR) and Disability Registry (DR) pin an earlier platform version (`0.0.0-develop.625`) and have minor differences (e.g., `iam-register` runs as a hook rather than immediately).

## Terminology introduced

- **`openg2p-registry`** — the single Helm chart that serves as the registry platform; every registry deployment uses it.
- **Domain registry chart** — a thin Helm wrapper chart for a specific registry type (e.g., Farmer Registry) that declares `openg2p-registry` as a pinned dependency.
- **`RP_VERSION`** — the registry platform version pin inside each API/Celery Dockerfile, specifying the base image tag.
- **Registry Hostname** (`global.registryHostname`) — the base hostname for a registry deployment; all API hostnames are derived from it.
- **Agent Portal Hostname** (`global.agentPortalHostname`) — the hostname for the Agent Portal UI, used by field agents.
- **`db-seed` Job** — the Helm hook Job (weight 10) that seeds the registry's database with metadata, forms, data scopes, approval policies, and optionally sample data.
- **`registrant-auth-bootstrap` Job** — the Helm hook (weight 15) that registers the registry in eSignet for national-ID login/credential issuance.
- **Hook weight** — an integer that controls the execution order of Helm hook Jobs; hooks run sequentially from lowest to highest weight, and a failure stops the chain.
- **`chart-inherit-questions`** — CI workflow input that invokes `inherit-questions.sh` from `openg2p-packaging` to generate a domain chart's `questions.yaml` from the platform chart.
- **`questions.own.yaml`** — a domain registry chart file containing questions for keys the wrapper adds beyond the platform; appended unchanged to the generated form.

## Cross-references

- Farmer Registry (domain registry example)
- Crop Sown Registry (domain registry example)
- Agents Registry (AR)
- Livestock Registry (LSR)
- National Social Registry (NSR)
- Disability Registry (DR)
- Registry Platform (`registry-platform` repository)
- OpenAgriStack
- AWE (Approval Workflow Engine) — registry depends on it for `db-seed` and approval policies
- IAM (Identity and Access Management) — `iam-register` Job registers staff portal tile and permissions
- Keycloak — `keycloak-init` Job creates clients, roles, and demo users
- eSignet — `registrant-auth-bootstrap` registers the registry for national-ID login
- Inji Certify — `agent-vc-register` configures credentials for agent-issued VCs
- Superset — `dashboards` Job imports reporting dashboards
- Registry Connector — has its own database created by `connector-postgres-init`
- ID Generator — has its own database created by `idgen-pg-init`; issues functional IDs (e.g., `FR-0007`)
- `openg2p-fastapi-common` — external library pulled by git ref into API/Celery images
- `iam-service` — external library pulled by git ref into API/Celery images
- `openg2p-packaging` — provides `inherit-questions.sh` used at CI packaging time

## Notes for synthesis

- The NSR and DR pinning `0.0.0-develop.625` while other registries are on a newer platform version is a noteworthy gap — the entity page for the registry platform should flag that not all registries are on the same platform version.
- The hostname migration section documents a breaking change with a manual remediation step; this is relevant operational knowledge for the registry entity page and any deployment playbook.
- The claim that a failed hook Job means all subsequent Jobs were never created (not just skipped) is a non-obvious operational characteristic worth surfacing in a deployment playbook's troubleshooting section.
- The table of Jobs per registry variant (FR, CSR, AR, LSR, NSR, DR) is the most authoritative mapping of which features are enabled by default per registry type — useful for entity pages for each domain registry.
- The `activity-samples` Job at hook weight 20 is flagged as able to **fail the release** if Master Data codes are missing; this is a significant operational risk worth highlighting.

## Links in the source

- [github.com/OpenG2P/registry-platform](https://github.com/OpenG2P/registry-platform)
- [ui/staff-ui/Dockerfile](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/Dockerfile)
- [ui/agent-ui/Dockerfile](https://github.com/OpenG2P/registry-platform/blob/develop/ui/agent-ui/Dockerfile)
