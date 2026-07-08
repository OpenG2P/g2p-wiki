---
title: Keycloak Init
type: entity
slug: entity-keycloak-init
commit_sha: 0372871de5ecdd78776162991e25ca7f18ebda12
sources:
  - raw/repos/keycloak-init/README.md
  - raw/repos/keycloak-init/helm/Chart.yaml
  - raw/repos/keycloak-init/helm/values.yaml
  - raw/repos/keycloak-init/helm/questions.yaml
  - raw/repos/keycloak-init/helm/templates/job.yaml
  - raw/repos/keycloak-init/helm/templates/client-secrets.yaml
  - raw/repos/keycloak-init/helm/templates/configmap.yaml
related: []
tags:
  - keycloak
  - auth
  - helm
  - kubernetes
  - init
  - iam
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/Chart.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/values.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/questions.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/templates/job.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/templates/client-secrets.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/templates/configmap.yaml
---
## Purpose

`keycloak-init` is a one-shot Kubernetes Job (backed by a Python image and a Helm chart) that automates Keycloak realm, client, and user provisioning for OpenG2P deployments. It is not a running service — it executes at Helm install or upgrade time, configures Keycloak to match the declared state, and exits. The entire operation is explicitly designed to be idempotent: realms that already exist in Keycloak are left untouched; only absent realms, clients, and users are created. This makes it safe to re-run on every Helm revision without side-effects.

## Public surface

This entity exposes no HTTP API. Its interface is the Helm `values.yaml` schema: callers (parent charts or operators) declare the desired Keycloak state as values, and the init job reconciles that state against a live Keycloak instance. The two config surfaces are:

- **Job inputs** — `KEYCLOAK_URL`, `KEYCLOAK_USER`, `KEYCLOAK_PASSWORD` (or an existing K8s Secret reference). Wired via Helm `questions.yaml` for Rancher-based installs.
- **Realm/client/user schema** — the `realms:` key in `values.yaml` is the full declarative spec. It supports: realm creation with optional theme overrides (`loginTheme`, `adminTheme`); confidential and public clients (distinguished by `publicClient: bool`); per-client role lists including composite roles; and per-realm user creation with realm-role and client-role-mapping assignments.

Full schema with field semantics is in `raw/repos/keycloak-init/helm/values.yaml` — the comments there are authoritative.

## Data model

`keycloak-init` owns no persistent datastore of its own. Its durable artefacts are Kubernetes objects:

- **ConfigMap** (`<release>-config`) — rendered from `realms:` values; holds `clients.yaml` mounted into the Job container at `/config`. Regenerated on each Helm upgrade.
- **K8s Secrets** (one per confidential client, named by `clientId`) — hold `client_secret`. Created on first install with a random 32-char alphanumeric value; the template checks for an existing secret before generating a new one, so secrets survive Helm upgrades. Annotated with `helm.sh/resource-policy: keep` so they are not deleted on `helm uninstall`.

The actual realm/client/user records live in Keycloak's own database; `keycloak-init` writes to them via the Keycloak Admin API. `keycloak-init` holds no read replica of this state.

## Rationale

**Job, not Deployment** — Keycloak configuration is bootstrap work, not steady-state work. A Job (with `backoffLimit: 3` and `ttlSecondsAfterFinished: 600`) runs to completion and cleans up, rather than occupying a pod slot indefinitely.

**Per-revision Job names** — the Job manifest appends `.Release.Revision` to its name, ensuring a new Job object is created on every `helm upgrade` without conflicting with the previous run's completed Job.

**Secret pre-generation in Helm, not in the Python script** — the `client-secrets.yaml` template generates client secrets at Helm render time and stores them as K8s Secrets before the Job runs. The Job then mounts each secret as a volume at `/secrets/<clientId>/client_secret`. This separation means secret rotation is controlled by Helm, not by the Python process, and the `resource-policy: keep` annotation prevents accidental deletion.

**Idempotency by convention** — the `values.yaml` documents that existing realms are left untouched. This relies on the Python init script making additive-only Keycloak API calls (create-if-absent), not on any Kubernetes reconciliation loop.

## State and lifecycle

The init entity itself is stateless between runs. The lifecycle is:

1. `helm install` / `helm upgrade` → Helm renders ConfigMap and client Secrets, then creates the Job.
2. Job Pod starts → mounts ConfigMap + client Secret volumes → Python process reads `/config/clients.yaml` and calls Keycloak Admin API.
3. Keycloak creates missing realms, clients, roles, and users. Existing objects are skipped.
4. Job completes (`Completed` or `Failed` after `backoffLimit` retries). Pod is garbage-collected after `ttlSecondsAfterFinished` (default 600 s).

Client secrets, once generated, persist in K8s until manually deleted. They are not rotated by subsequent Helm upgrades.

## Dependencies

**External:**
- **Keycloak** — target system; must be reachable at `KEYCLOAK_URL` during Job execution. The configured user must have client-management permissions in the target realms.
- **Kubernetes** (batch/v1 Job, v1 ConfigMap, v1 Secret) — runtime environment.

**Internal (OpenG2P):**
- Consumed as a sub-chart or standalone chart by every OpenG2P module that requires Keycloak clients (Social Registry staff portal, PBMS, etc.). The `global.keycloakBaseUrl` value allows parent charts to inject the Keycloak URL without repeating it per-chart.

## Cross-layer flows

- Keycloak client bootstrapping during deployment — Helm renders config → Job runs → Keycloak Admin API called → clients/roles/users created — no flow page exists yet.
- Parent chart integration pattern — module Helm charts include `keycloak-init` as a dependency, passing their client definitions via `realms:` values — no flow page exists yet.

## Deployment shape

Single Kubernetes `batch/v1` Job per Helm revision. No Deployment, no StatefulSet, no persistent volumes. The Docker image (`openg2p/keycloak-init:develop`) is a Python process; no sidecar containers. Config surface: four Rancher `questions.yaml` prompts (Keycloak URL, user, secret name, secret key) plus the open-ended `realms:` values tree.

Helm chart metadata in `raw/repos/keycloak-init/helm/Chart.yaml`. Job template in `raw/repos/keycloak-init/helm/templates/job.yaml`.

## Where to read deeper

- `raw/repos/keycloak-init/helm/values.yaml` — authoritative schema for the `realms:` config including all field semantics and a worked example.
- `raw/repos/keycloak-init/helm/templates/job.yaml` — how env vars and secret volumes are wired into the Job container.
- `raw/repos/keycloak-init/helm/templates/client-secrets.yaml` — the idempotent secret-generation pattern (lookup before generate).
- `raw/repos/keycloak-init/helm/templates/configmap.yaml` — how `realms:` values are rendered into the `clients.yaml` the Python process reads.
