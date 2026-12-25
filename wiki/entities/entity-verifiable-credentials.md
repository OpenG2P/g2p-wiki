---
title: Verifiable Credentials
type: entity
slug: entity-verifiable-credentials
commit_sha: 8b7b65438bcd400963620796ea8d1b4a20ba7a95
sources:
  - raw/repos/verifiable-credentials/README.md
  - raw/repos/verifiable-credentials/helm/openg2p-inji-certify/Chart.yaml
  - >-
    raw/repos/verifiable-credentials/helm/openg2p-inji-certify/files/db-init/01-certify-init.sql
  - >-
    raw/repos/verifiable-credentials/helm/openg2p-inji-certify/files/config/certify-base.properties
  - raw/repos/verifiable-credentials/helm/openg2p-inji-certify/questions.yaml
  - raw/repos/verifiable-credentials/helm/openg2p-inji-certify/values.yaml
  - >-
    raw/repos/verifiable-credentials/helm/openg2p-inji-certify/templates/certify/configmap.yaml
  - >-
    raw/repos/verifiable-credentials/helm/openg2p-inji-certify/templates/certify/deployment.yaml
  - >-
    raw/repos/verifiable-credentials/helm/openg2p-inji-certify/templates/certify/p12-backup-rbac.yaml
  - >-
    raw/repos/verifiable-credentials/helm/openg2p-inji-certify/templates/certify/pvc.yaml
  - >-
    raw/repos/verifiable-credentials/helm/openg2p-inji-certify/templates/virtualservice.yaml
  - raw/repos/verifiable-credentials/helm/openg2p-inji-verify/Chart.yaml
  - >-
    raw/repos/verifiable-credentials/helm/openg2p-inji-verify/templates/_helpers.tpl
  - >-
    raw/repos/verifiable-credentials/helm/openg2p-inji-verify/templates/verify/deployment.yaml
related: []
tags:
  - verifiable-credentials
  - inji
  - mosip
  - helm
  - vc-issuance
  - openid4vci
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/README.md
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-certify/Chart.yaml
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-certify/files/db-init/01-certify-init.sql
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-certify/files/config/certify-base.properties
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-certify/questions.yaml
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-certify/values.yaml
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-certify/templates/certify/configmap.yaml
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-certify/templates/certify/deployment.yaml
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-certify/templates/certify/p12-backup-rbac.yaml
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-certify/templates/certify/pvc.yaml
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-certify/templates/virtualservice.yaml
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-verify/Chart.yaml
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-verify/templates/_helpers.tpl
  - >-
    https://github.com/OpenG2P/verifiable-credentials/blob/8b7b65438bcd400963620796ea8d1b4a20ba7a95/helm/openg2p-inji-verify/templates/verify/deployment.yaml
input_hash: 6fb2fb5a4445ee611612e0a9a042c23a5cecdcc3fc6c200b80ea73d9caf6f108
---
## Purpose

This repository packages MOSIP's Inji Certify as an OpenG2P-ready VC issuer and pairs it with an Inji Verify deployment for the verifier side. Its primary deliverable is **Phase 1: paper credential** — an authenticated agent (via the Agent Portal API, which lives in `openg2p-registry-gen2-apis`) looks up a citizen by functional ID, pushes the claims to Certify, Certify signs them, and the result prints as a PDF carrying an offline-verifiable signed QR code. The citizen needs no device, no login, and no connectivity; a verifier scans the QR with Inji Verify and validates the signature offline. Phase 2 (device wallet / OpenID4VCI pull) is designed but not the current deliverable. The repo is infrastructure-only: it provides Helm charts and a Java data-provider plugin, but it does not own the per-registry VC definitions — credential types, templates, fields, and views are owned and registered by consuming modules (e.g., NSR).

## Public surface

This repository is a Helm chart package, not an API server. The runtime surface belongs to the upstream Inji Certify service it deploys.

Certify exposes its REST API under `/v1/certify` on port 8090. The base properties file lists the main URL groups: issuance endpoints (`/issuance/**`), credential-offer endpoints (`/credential-offer-data/**`, `/pre-authorized-data/**`), discovery endpoints (`/.well-known/**`), rendering templates (`/rendering-template/**`), and system-info/actuator endpoints. The issuance endpoints are auth-filtered; all others bypass auth (see `mosip.certify.security.ignore-auth-urls` in `certify-base.properties`).

Two routing decisions in the VirtualService template are non-obvious and operationally critical:

- `/.well-known/did.json` and `/.well-known/jwks.json` are rewritten to their servlet-path equivalents (`/v1/certify/.well-known/...`) by an Istio VirtualService rule. Without this, the issuer DID stamped into every credential does not resolve — a verifier can fetch the credential but cannot verify it.
- OpenID4VCI wallet discovery endpoints (`/.well-known/openid-credential-issuer`, `/.well-known/oauth-authorization-server`) are rewritten the same way, so wallets can redeem credential offers.

Full property surface: [`raw/repos/verifiable-credentials/helm/openg2p-inji-certify/files/config/certify-base.properties`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-certify/files/config/certify-base.properties) and the ConfigMap template at [`helm/openg2p-inji-certify/templates/certify/configmap.yaml`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-certify/templates/certify/configmap.yaml).

## Data model

The `certify` PostgreSQL schema owns six tables. Full column definitions are in [`raw/repos/verifiable-credentials/helm/openg2p-inji-certify/files/db-init/01-certify-init.sql`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-certify/files/db-init/01-certify-init.sql).

- **`key_alias`** — registry of all cryptographic key pairs managed by Certify's keymanager (app ID, ref ID, expiry, status). The soft-delete pattern (`is_deleted`, `del_dtimes`) is used here and in every other table.
- **`key_policy_def`** — rotation policy per application (`ROOT`, `CERTIFY_SERVICE`, `CERTIFY_PARTNER`, `CERTIFY_VC_SIGN_RSA`, `CERTIFY_VC_SIGN_ED25519`). Seeds at schema init time; determines how long each key class is valid and how early to alert on expiry.
- **`key_store`** — encrypted private keys; each row references a `master_key` alias from `key_alias`. Together with `key_alias` and the PKCS12 keystore file, these rows constitute the issuer identity — they cannot be decrypted without the `.p12` file.
- **`ca_cert_store`** — CA certificate trust anchors for partner verification.
- **`rendering_template`** — SVG/HTML templates used to render credentials visually (PDF generation).
- **`credential_config`** — the VC type registry: one row per credential type, carrying the credential format, signing algorithm, cryptographic suite, display metadata, subject schema, QR settings, and plugin configuration. **This table is intentionally left empty by this chart.** Consuming modules (registries) register their own rows via their own Jobs. The table enforces uniqueness across `(credential_type, context, credential_format)`, `(sd_jwt_vct, credential_format)`, and `(doctype, credential_format)`.

## Rationale

**Certify vs Verify as separate charts.** Issuer and verifier sit on opposite sides of a trust boundary. Separating them prevents a single compromised install from holding both roles and matches the deployment topology where verifiers can be operated by third parties.

**No MOSIP config-server dependency.** Upstream Inji Certify images pull base configuration from a Spring Cloud Config server. OpenG2P eliminated this dependency by embedding the full property set in a Kubernetes ConfigMap (`spring.cloud.config.enabled=false`). The ConfigMap template appends OpenG2P-specific overrides after the vendored base; since Spring's `.properties` format takes the last occurrence of a key, the override block wins deterministically without any merging logic.

**DB schema init as initContainer, not a Helm hook Job.** The initContainer is explicitly documented in the deployment template: as a post-install hook, the Job was skipped on failed releases (leaving Certify crash-looping on `relation "key_alias" does not exist`), and under `helm --wait` it deadlocked (Helm waited for Certify to be ready before running the hook, but Certify needed the tables to become ready). An init container ties schema creation to the pod lifecycle, runs in the right order on every start, and is mutable on upgrade.

**Certify as its own OAuth AS (no eSignet) for Phase 1.** The base properties point Certify's auth endpoints at an eSignet mock. The OpenG2P override block redirects the issuer URI, JWKS URI, and allowed audiences to Certify's own domain, making Certify self-contained for the pre-authorized-code push flow used in Phase 1 paper credential issuance.

**Keystore persistence design.** The `.p12` file, the encrypted key rows in PostgreSQL, and the keystore password form an inseparable 3-part bundle. Losing any one of them makes every previously issued credential unverifiable. The chart defaults to a durable PVC plus an optional sidecar that backs up the file to a Kubernetes Secret (so namespace-level backup tooling captures it). An `existingSecret` escape hatch allows restore from a backed-up identity.

**`vcExpiryDuration` is per-deployment, not per credential type.** This is noted as a limitation in the values file. A registry needing different validity periods for different credential types (e.g., 1-year vs 5-year) cannot express that today; it requires upstream Certify changes.

## State and lifecycle

The keymanager key lifecycle is policy-driven via `key_policy_def`:

- Keys are generated on first use for each app-ID/ref-ID pair.
- Validity duration and pre-expire alert days are configured per app class (ROOT: 8 years; CERTIFY_SERVICE / CERTIFY_PARTNER / signing keys: 3 years).
- The `status_code` column on `key_alias` tracks active/expired state; `is_deleted` soft-deletes rotated keys while preserving historical rows needed to verify credentials issued under old keys.

The `credential_config` table has a `status` column, but the values and transition rules are not visible in the structural files — they are managed by the upstream Certify service.

## Dependencies

**Internal (OpenG2P):**
- `openg2p-registry-gen2-apis` — Agent Portal API; the Phase 1 issuance entry point that pushes claims to Certify. Not in this repo.
- Consuming registry modules (NSR, Farmer Registry, etc.) — register `credential_config` rows and own VC templates. Not in this repo.

**External:**
- **MOSIP Inji Certify** (`injistack/inji-certify-with-plugins`) — the runtime being deployed. Default image tag `0.14.0`.
- **MOSIP Inji Verify** — the verifier runtime.
- **PostgreSQL** — `inji_certify` database; reuses the shared cluster PostgreSQL (`commons-postgresql`).
- **PKCS12 keystore** — durable PVC (default) or restored from a Kubernetes Secret; holds the issuer master signing key.
- **Istio** — VirtualService and optional Gateway for external routing and the critical `.well-known` path rewrites.

## Cross-layer flows

- Phase 1 paper credential issuance (Agent Portal → Certify push → PDF with signed QR) — no flow page exists yet.
- Phase 2 OpenID4VCI wallet pull (wallet → Certify → registry DataProvider plugin → credential) — no flow page exists yet.

## Deployment shape

Two Helm charts, published to the `openg2p/charts` registry by CI:

**`openg2p-inji-certify`** — one Deployment (HPA optional, 1–4 replicas), one Service (ClusterIP), one ConfigMap (full Spring properties), one PVC (keystore, 64 MiB), one ServiceAccount with a narrowly-scoped Role for the keystore-backup sidecar. Dependencies: `common` (OpenG2P Bitnami-wrapper), `postgres-init` (creates DB and least-privilege user). The DB schema is applied by an initContainer on every pod start (idempotent check: does `certify.key_alias` exist?). Normally installed as part of `commons-services` with the alias `injiCertify`.

**`openg2p-inji-verify`** — one Deployment (stateless by default: Spring `local` profile, in-memory HSQLDB). No PostgreSQL dependency. No `postgres-init`. Deliberately no `verify-ui` — this chart deploys only the `verify-service` backend.

Helm values: [`raw/repos/verifiable-credentials/helm/openg2p-inji-certify/values.yaml`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-certify/values.yaml) and [`raw/repos/verifiable-credentials/helm/openg2p-inji-verify/values.yaml`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-verify/values.yaml).

## Where to read deeper

- [`raw/repos/verifiable-credentials/README.md`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/README.md) — phase-by-phase design overview, issuer identity backup guidance, what is and is not in this repo.
- [`raw/repos/verifiable-credentials/helm/openg2p-inji-certify/files/db-init/01-certify-init.sql`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-certify/files/db-init/01-certify-init.sql) — full Certify schema (keymanager tables, `credential_config`, key policies).
- [`raw/repos/verifiable-credentials/helm/openg2p-inji-certify/files/config/certify-base.properties`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-certify/files/config/certify-base.properties) — full Spring property surface; auth URL patterns, keymanager config, cache config.
- [`raw/repos/verifiable-credentials/helm/openg2p-inji-certify/templates/virtualservice.yaml`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-certify/templates/virtualservice.yaml) — `.well-known` rewrite rules; critical for DID resolution and wallet discovery.
- [`raw/repos/verifiable-credentials/helm/openg2p-inji-certify/templates/certify/deployment.yaml`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-certify/templates/certify/deployment.yaml) — initContainer logic and the rationale comment for why it is not a Job.
- [`raw/repos/verifiable-credentials/helm/openg2p-inji-certify/values.yaml`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-certify/values.yaml) — keystore persistence modes, `vcExpiryDuration` limitation note, `credential_config` ownership note.
- [`raw/repos/verifiable-credentials/helm/openg2p-inji-certify/questions.yaml`](https://github.com/OpenG2P/verifiable-credentials/blob/develop/helm/openg2p-inji-certify/questions.yaml) — Rancher-compatible operator UI; best single-file summary of what an operator must configure.
