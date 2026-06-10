---
title: Keycloak Init
type: entity
slug: entity-keycloak-init
commit_sha: 6ccd70409624aa6b3e5baf868744972402a1bc8c
sources:
  - raw/repos/keycloak-init/README.md
  - raw/repos/keycloak-init/helm/Chart.yaml
  - raw/repos/keycloak-init/helm/questions.yaml
  - raw/repos/keycloak-init/helm/templates/client-secrets.yaml
  - raw/repos/keycloak-init/helm/templates/configmap.yaml
  - raw/repos/keycloak-init/helm/templates/job.yaml
  - raw/repos/keycloak-init/helm/values.yaml
related: []
tags:
  - keycloak
  - iam
  - infrastructure
  - helm
  - deployment
  - init
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/helm/Chart.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/helm/questions.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/helm/templates/client-secrets.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/helm/templates/configmap.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/helm/templates/job.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/helm/values.yaml
---
## Purpose

`keycloak-init` is a one-shot Kubernetes Job packaged as a Helm chart whose sole purpose is to bootstrap Keycloak with the realms, clients, roles, and users that OpenG2P deployments require. It is not a long-running service — it runs to completion at install or upgrade time, then exits. It is designed to be used as a dependency sub-chart: parent charts declare the `realms:` values; this chart does the Keycloak Admin API work. The underlying Python image (`openg2p/keycloak-init`) performs the actual API calls.

## Public surface

There are no HTTP endpoints. The public contract of this entity is entirely its **Helm values interface**, specifically the `realms:` hierarchy. A caller chart populates this structure (default is `realms: {}`); this chart renders it into a ConfigMap, mounts it into the Job, and drives Keycloak via its Admin API. The four Rancher-UI configuration questions (`keycloak.url`, `keycloak.user`, `keycloak.existingSecret`, `keycloak.existingSecretKey`) represent the minimal required connection config. Full values schema in `raw/repos/keycloak-init/helm/values.yaml`.

The `realms:` hierarchy supports per-realm: optional theme configuration (loginTheme, adminTheme), a list of clients (with optional composite role definitions), and a list of users with realm/client role mappings.

## Data model

This entity owns no database. Its durable artefacts are:

- **Keycloak realm/client/user objects** — the state written to Keycloak. Realms are created if absent; existing realms are left untouched (idempotent). Clients and users within a realm are configured per spec.
- **Kubernetes Secrets (one per client)** — auto-generated 32-character random secrets, stored as K8s `Secret` objects annotated `helm.sh/resource-policy: keep`. The `keep` annotation means these secrets survive `helm delete` — a deliberate design to prevent credential rotation accidents. On re-deploy, existing secrets are preserved; new random values are only written for clients that have no prior secret.

The relationship between these two artefacts: the K8s Secret is generated *before* the Job runs (by the Helm templates), then mounted into the Job container at `/secrets/<clientId>/client_secret`, so the Python script reads and registers the pre-generated secret in Keycloak rather than generating it at runtime.

## Rationale

The Job-over-Deployment pattern is appropriate because Keycloak bootstrapping is an initialisation operation, not a continuous service. Re-running is harmless by design (idempotent), and the revision-stamped job name (`<release>-<revision>`) ensures a fresh job pod runs on every `helm upgrade` — meaning new clients or users added via a values change are automatically provisioned without manual intervention.

The `realms: {}` default (no built-in realm config) reflects a deliberate sub-chart posture: this chart has no opinion about what realms OpenG2P needs; every caller chart supplies its own. This avoids coupling the init utility to any particular product's IAM shape.

The `keep` policy on client secrets is a safety guard: Keycloak clients that lose their registered secret break all integrated services. By keeping the K8s Secret alive even if the Helm release is deleted and re-installed, downstream services that read the secret from Kubernetes continue to work without reconfiguration.

The sources do not capture why the Python implementation was chosen over a shell/curl approach, or why secrets are pre-generated in Helm templates rather than inside the Job — these warrant review.

## State and lifecycle

The Job lifecycle is simple: `Pending → Running → Succeeded` (or `Failed` with up to `backoffLimit: 3` retries, `restartPolicy: OnFailure`). Jobs are cleaned up automatically after `ttlSecondsAfterFinished: 600` seconds. There is no application-level state machine; the Job is either running or done.

Keycloak-side state transitions driven by the job: realm `absent → present` (create-if-missing), client `absent → configured` (idempotent upsert), user `absent → present` with initial password (marked temporary).

## Dependencies

**External:**
- **Keycloak** — the target IdP. Accessed via its Admin REST API. Requires an admin-privileged user credential (supplied via `keycloak.user` + secret).
- **Kubernetes** — job execution runtime and secret storage. The chart assumes a K8s cluster with standard `batch/v1` Job support.

**Internal (OpenG2P):**
- Consumed by every OpenG2P product that requires Keycloak realm/client setup — parent charts declare this as a sub-chart dependency. No direct code coupling to other OpenG2P repos is visible in the structural files.

## Cross-layer flows

- Keycloak bootstrapping during OpenG2P product deployment — triggered as part of `helm install`/`helm upgrade` for any parent chart that includes `keycloak-init` as a sub-chart — no flow page exists yet.

## Deployment shape

Single Kubernetes Job, run-to-completion. No persistent pods. One job runs per Helm revision (release name is included in the job name to allow concurrent installs across namespaces). Client secrets (N Secrets, one per configured client across all realms) persist in the namespace with `keep` policy. No persistent volumes, no databases, no message queues. Config surface: 4 required Helm values for Keycloak connection + the `realms:` hierarchy (fully caller-defined).

See `raw/repos/keycloak-init/helm/templates/job.yaml` for the job spec and volume mount wiring; `raw/repos/keycloak-init/helm/templates/client-secrets.yaml` for the secret pre-generation logic.

## Where to read deeper

- `raw/repos/keycloak-init/helm/values.yaml` — canonical schema for the `realms:` hierarchy with inline examples; the contract for all caller charts
- `raw/repos/keycloak-init/helm/templates/client-secrets.yaml` — idempotent secret pre-generation logic, including the `keep` policy and existing-secret preservation
- `raw/repos/keycloak-init/helm/templates/job.yaml` — job spec: env vars injected, config/secret volume mounts, retry policy
- `raw/repos/keycloak-init/helm/templates/configmap.yaml` — how the `realms:` values tree is rendered into the `clients.yaml` config file consumed by the Python script
