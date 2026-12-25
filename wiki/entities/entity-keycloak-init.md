---
title: Keycloak Init
type: entity
slug: entity-keycloak-init
commit_sha: 58fb55dcdab5c7117d0ab7000784de81f73cd218
sources:
  - raw/repos/keycloak-init/README.md
  - raw/repos/keycloak-init/helm/Chart.yaml
  - raw/repos/keycloak-init/helm/questions.yaml
  - raw/repos/keycloak-init/helm/values.yaml
  - raw/repos/keycloak-init/helm/templates/client-secrets.yaml
  - raw/repos/keycloak-init/helm/templates/configmap.yaml
  - raw/repos/keycloak-init/helm/templates/job.yaml
related: []
tags:
  - keycloak
  - iam
  - init
  - helm
  - kubernetes
  - job
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/58fb55dcdab5c7117d0ab7000784de81f73cd218/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/58fb55dcdab5c7117d0ab7000784de81f73cd218/helm/Chart.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/58fb55dcdab5c7117d0ab7000784de81f73cd218/helm/questions.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/58fb55dcdab5c7117d0ab7000784de81f73cd218/helm/values.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/58fb55dcdab5c7117d0ab7000784de81f73cd218/helm/templates/client-secrets.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/58fb55dcdab5c7117d0ab7000784de81f73cd218/helm/templates/configmap.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/58fb55dcdab5c7117d0ab7000784de81f73cd218/helm/templates/job.yaml
input_hash: df5ac1e871449442dcaedda9c5d7ea129fb19838f69c240f57ce36f25b97cca9
---
## Purpose

`keycloak-init` is a one-shot provisioning utility that creates and configures Keycloak realms, clients, users, and roles to match OpenG2P's IAM requirements. It runs as a Kubernetes Job rather than a long-running service: it connects to an existing Keycloak instance, applies the declared configuration idempotently, and exits. Its primary consumer is the OpenG2P Helm umbrella chart, which calls it as a post-install hook to bootstrap the IAM configuration that every other service depends on (staff portal, agent portal, registry, etc.).

## Public surface

No HTTP API. The utility is entirely configuration-driven: it reads a YAML file mounted at `/config/clients.yaml` (derived from Helm values) and three environment variables — `KEYCLOAK_URL`, `KEYCLOAK_USER`, `KEYCLOAK_PASSWORD` — then exits. The configuration schema (realms, clients, users, roles, protocol mappers) is fully documented in [`helm/values.yaml`](https://github.com/OpenG2P/keycloak-init/blob/develop/helm/values.yaml), which serves as the canonical contract for callers.

## Data model

No database. The authoritative state lives in the Keycloak instance being provisioned. The Helm chart does manage one Kubernetes resource class worth noting:

- **K8s Secret per confidential client** — one `Opaque` Secret named after the `clientId`, holding a `client_secret` field. Generated on first install (`randAlphaNum 32`), then preserved across upgrades by looking up the existing Secret before writing. Annotated `helm.sh/resource-policy: keep` so a Helm uninstall does not delete the credential. A client declared in multiple realms shares one Secret (same `clientId` → same Secret name).

- **ConfigMap** — holds the full realm configuration as a rendered YAML blob. Regenerated on every Helm upgrade; consumed by the Job container as a read-only volume.

## Rationale

Two non-obvious engineering decisions are present in the source:

**Hash-based Job naming.** Kubernetes Jobs have an immutable `spec.template`. Adding a realm or client changes the pod template (new volumeMount / volume per client Secret), but a failed install does not advance `Release.Revision`. On retry, the same Job name collides with the changed template and the apply fails — which silently skips every other post-install hook (database seeds, etc.) in the parent chart. The Job name is therefore formed as `<fullname>-<revision>-<8-char hash of realms+keycloak+image>`, guaranteeing a new name whenever the template changes. The old Job is pruned by Helm on the next successful upgrade. This is documented in a detailed comment in [`helm/templates/job.yaml`](https://github.com/OpenG2P/keycloak-init/blob/develop/helm/templates/job.yaml).

**Client-scoped Secrets (not realm-scoped).** Because a single OAuth client can appear in more than one realm (e.g., a service-account provisioned in both `staff` and `agent`), Secrets are keyed by `clientId` rather than by realm. Deduplication is enforced at the template level with a `$seen` dict — the same client ID emits exactly one Secret regardless of how many realms declare it.

## State and lifecycle

The provisioning operation is idempotent by design:

- **Realm** — created if absent; existing realms are left untouched. Themes, display names, and user-profile attributes are applied declaratively.
- **Client** — upserted on every run (create or update). Client attributes and protocol mappers are synced on each run, including against pre-existing clients.
- **Client secret** — generated once and preserved. The Helm template reads the existing K8s Secret value before writing, so upgrades do not rotate credentials unless the Secret is manually deleted.
- **Users** — declared users are created; the source is silent on what happens to users already present.

The Job runs with `restartPolicy: OnFailure` and a configurable `backoffLimit` (default 3). It is cleaned up after `ttlSecondsAfterFinished` seconds (default 600).

## Dependencies

**External:**
- **Keycloak** — the target IAM server. Must be reachable at `KEYCLOAK_URL`; requires a user with client-management permissions (defaults to `admin`).
- **Kubernetes** — runs as a `batch/v1` Job; uses K8s Secrets and ConfigMaps.

**Internal:**
- No hard dependency on other OpenG2P services at runtime, but it is implicitly a prerequisite for every OpenG2P service that authenticates via Keycloak (staff portal, agent portal, registry, etc.).

## Cross-layer flows

No existing flow pages cover the OpenG2P deployment initialization sequence that this utility anchors — no flow page exists yet.

## Deployment shape

A single Kubernetes Job per Helm release. No persistent processes, no databases, no queues. The entire configuration surface is [`helm/values.yaml`](https://github.com/OpenG2P/keycloak-init/blob/develop/helm/values.yaml) (realm tree) plus the four Helm questions exposed through the Rancher UI (`keycloak.url`, `keycloak.user`, `keycloak.existingSecret`, `keycloak.existingSecretKey`).

The utility ships as a Docker image (`openg2p/keycloak-init`, tag `develop` by default) and is typically installed as a dependency chart inside a parent umbrella chart rather than as a standalone release.

## Where to read deeper

- [`raw/repos/keycloak-init/helm/values.yaml`](https://github.com/OpenG2P/keycloak-init/blob/develop/helm/values.yaml) — full realm/client/user configuration schema with inline documentation; the canonical contract for callers.
- [`raw/repos/keycloak-init/helm/templates/job.yaml`](https://github.com/OpenG2P/keycloak-init/blob/develop/helm/templates/job.yaml) — hash-based Job naming rationale (long comment at top of file).
- [`raw/repos/keycloak-init/helm/templates/client-secrets.yaml`](https://github.com/OpenG2P/keycloak-init/blob/develop/helm/templates/client-secrets.yaml) — idempotent Secret generation and deduplication logic.
- [`raw/repos/keycloak-init/helm/templates/configmap.yaml`](https://github.com/OpenG2P/keycloak-init/blob/develop/helm/templates/configmap.yaml) — how realm values are serialised into the ConfigMap consumed by the Job.
