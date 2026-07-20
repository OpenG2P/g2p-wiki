---
title: Keycloak Init
type: entity
slug: entity-keycloak-init
commit_sha: 0372871de5ecdd78776162991e25ca7f18ebda12
sources:
  - raw/repos/keycloak-init/README.md
  - raw/repos/keycloak-init/helm/Chart.yaml
  - raw/repos/keycloak-init/helm/values.yaml
  - raw/repos/keycloak-init/helm/templates/job.yaml
  - raw/repos/keycloak-init/helm/templates/configmap.yaml
  - raw/repos/keycloak-init/helm/templates/client-secrets.yaml
  - raw/repos/keycloak-init/helm/questions.yaml
related:
  - entity-iam-service
tags:
  - keycloak
  - iam
  - init-job
  - helm
  - infrastructure
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/Chart.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/values.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/templates/job.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/templates/configmap.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/templates/client-secrets.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/questions.yaml
---
## Purpose

`keycloak-init` is a run-once Kubernetes Job, packaged as a Helm chart, that bootstraps Keycloak realms, clients, client roles, and users to the configuration required by OpenG2P deployments. It is not a long-running service — it fires once per Helm release revision, idempotently creates what is missing, and exits. Its role in the stack is to decouple IAM bootstrapping from individual service deployments: every OpenG2P module that depends on Keycloak authentication can declare its client requirements here rather than embedding init logic in its own chart.

## Public surface

There is no HTTP API. The public interface is the Helm `values.yaml` configuration contract. Callers (parent charts, Rancher UI) supply:

- Keycloak server coordinates (`keycloak.url`, `keycloak.user`, a password or reference to a K8s Secret).
- A `realms` map describing every realm, client, role, and user to create. This is the primary input; the chart itself has no defaults for `realms` — it is always provided by the caller.

The Rancher UI surface (`helm/questions.yaml`) exposes only the four Keycloak connection fields; realm/client configuration is passed as structured values by parent charts.

Full `values.yaml` schema — including all optional fields and composite role structure — is in `raw/repos/keycloak-init/helm/values.yaml`, which carries inline documentation.

## Data model

The job does not own a database. It manages Keycloak-side entities:

- **Realm** — top-level Keycloak namespace. Created if absent; left untouched if it already exists. Optional `themes` (loginTheme, adminTheme) are set at creation time.
- **Client** — OAuth2/OIDC client within a realm. Two modes: `publicClient: true` (SPA/browser-only, no secret) or confidential (default, secret required). Clients carry redirect URIs, web origins, and an ordered list of roles.
- **Client role** — simple (name only) or composite (name + list of child role names). Composite roles bundle permissions into an assignable group.
- **User** — optional bootstrap users per realm, with initial passwords and pre-assigned realm-level and client-level roles. Intended for seeding admin or service accounts.

Confidential client secrets are materialised as Kubernetes `Secret` objects (one per client, named by `clientId`), not stored in Keycloak config. The Helm template generates secrets only on first install; subsequent upgrades preserve the existing secret value via `helm.sh/resource-policy: keep`.

## Rationale

The init-job pattern was chosen over embedding Keycloak setup in each service's own chart because OpenG2P deployments involve many services that share realms and may share roles. A centralised init job avoids race conditions (two services trying to create the same realm simultaneously) and gives operators a single place to audit and declare the full IAM topology.

Idempotency — create if absent, leave if present — is a deliberate choice that protects production realms from being reset by a re-deploy. The trade-off is that post-creation mutations (renaming a client, changing themes on an existing realm) are not handled automatically; an operator would need to act manually.

The job name includes `.Release.Revision` so every `helm upgrade` triggers a new Job object; Kubernetes does not re-run a completed Job by name, so the versioned name is required for upgrade-time re-execution.

Client secrets are volume-mounted into the container (at `/secrets/<clientId>/client_secret`) rather than passed as environment variables, following the principle of least exposure for credentials.

## State and lifecycle

The job itself is ephemeral: `pending → running → succeeded | failed`. On failure it retries up to `backoffLimit: 3` (default); after success or exhausted retries the Job object is cleaned up after `ttlSecondsAfterFinished: 600` seconds (default 10 minutes).

The Keycloak entities it creates are persistent. The lifecycle of a confidential client secret is: auto-generated on first install (32-char random alphanumeric, base64-encoded), preserved across all subsequent upgrades by the `keep` resource policy. An operator wishing to rotate a secret must delete the K8s Secret object before upgrading.

## Dependencies

**External:**
- Keycloak — the target IAM server. The job authenticates as a Keycloak admin user and uses the Keycloak Admin REST API to create entities.
- Kubernetes — Job, ConfigMap, and Secret objects are all created in-cluster.

**Internal OpenG2P:**
- No runtime dependency on other OpenG2P services. Other OpenG2P services depend on the *output* of this job (the Keycloak clients it creates), but there is no service-to-service call at runtime.

## Cross-layer flows

- Keycloak bootstrap as a prerequisite to all service-level authentication flows — no flow page exists yet.

## Deployment shape

Single Kubernetes Job. One container: `openg2p/keycloak-init:<tag>`. No persistent volumes, no databases. Configuration is mounted from a ConfigMap; confidential client secrets are mounted from K8s Secrets. Credentials for the Keycloak admin user come from an existing K8s Secret referenced by name.

The chart is registered in the Rancher catalog (`catalog.cattle.io/display-name: "OpenG2P Keycloak Init"`), meaning it can be deployed from the Rancher UI as a standalone app or as a dependency in a parent chart.

See `raw/repos/keycloak-init/helm/templates/job.yaml` for the full Job spec and volume-mount wiring.

## Where to read deeper

- `raw/repos/keycloak-init/helm/values.yaml` — authoritative schema for the `realms` input structure, with inline documentation and a worked example.
- `raw/repos/keycloak-init/helm/templates/job.yaml` — Job spec: env vars, volume mounts, secret injection pattern.
- `raw/repos/keycloak-init/helm/templates/client-secrets.yaml` — how confidential client secrets are generated and preserved across upgrades.
- `raw/repos/keycloak-init/helm/templates/configmap.yaml` — how `realms` values are rendered into the `clients.yaml` config file consumed by the Python container.
