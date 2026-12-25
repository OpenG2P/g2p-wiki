---
title: OpenG2P Security Posture
type: concept
slug: concept-openg2p-security
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/awe/README.md
  - raw/repos/consent-manager/README.md
  - raw/repos/commons/README.md
  - raw/repos/commons/charts/openg2p-commons-base/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-approval-workflow
  - concept-consent-management
  - entity-audit-manager
  - entity-awe
  - entity-consent-manager
  - entity-commons
tags:
  - security
  - audit
  - penetration-test
  - rbac
  - keycloak
  - mfa
  - consent
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/Chart.yaml
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P's security posture rests on three reinforcing layers: an independent third-party penetration testing programme with verified remediation; a set of platform-level security services (audit trail, consent enforcement, approval workflow, RBAC); and deployment-level controls (mTLS, virus scanning, HSM, PII-redacted logs). In June 2025, the security firm GHSC issued a consolidated assurance letter granting OpenG2P an **A+ security rating** after completing full penetration tests and verified re-tests across four platform applications ([[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]]).

## Where it appears

**Third-party penetration testing programme (GHSC, 2025):**

GHSC conducted initial tests between February 24 and March 10, 2025, following OWASP methodologies, and re-tests between May and June 2025. Per-application findings:

| Application | Initial vulns | Severity breakdown | Re-test outcome |
|---|---|---|---|
| PBMS | 15 | 0 critical, 0 high, 5 medium, 8 low, 2 info | 13 of 15 remediated ([[source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy]]) |
| Social Registry | 20 | Critical/High/Medium/Low/Info present | Re-tested ([[source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98]]) |
| SPAR | 3 | 2 medium, 1 info | All remediated ([[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]]) |
| G2P Bridge | 7 | 1 high, 6 medium | Re-tested ([[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]]) |

The consolidated assurance letter ([[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]]) covers all four applications and reports the A+ rating outcome.

**Platform-level security services:**

**Audit Manager** ([[entity-audit-manager]]) — Immutable, time-partitioned PostgreSQL audit event log with 7-year default retention (84 months configurable). Every module posts CloudEvents over HTTP (202 Accepted fire-and-forget); Kafka is the durable boundary — events that reach Kafka survive pod restarts; idempotent inserts on (`id`, `occurred_at`) prevent replay duplicates. The `/config` endpoint deliberately excludes secrets and bootstrap URLs from its non-sensitive tunables snapshot. Kafka partition count governs HPA ceiling (one consumer per replica, one partition per consumer in group).

**Consent Manager** ([[entity-consent-manager]]) — Policy Decision Point (PDP) for all outbound data sharing. Registries call `POST /consent/v1/validate` before releasing data; the CM evaluates the partner-signed JWS or stored consent artefact against Partner Management policies and returns a permit or deny with reason code and effective data scopes. The public JWKS endpoint (`/.well-known/jwks.json`) enables offline consent token verification without a CM network dependency.

**AWE** ([[entity-awe]]) — Approval Workflow Engine enforces human oversight before any registry record change takes effect. Decisions are immutable once written (`approval_decision` table). Policy changes are version-pinned: in-flight requests remain governed by the policy version active at submission. All AWE mutations require `AWE_ADMIN` Bearer token; audit of admin and ops actions recorded in `audit_action` table with before/after snapshots.

**Identity and access control:**

- All staff and partner APIs use Keycloak Bearer token authentication with RBAC.
- AWE enforces `AWE_ADMIN` / `AWE_VIEWER` roles extracted from token claims.
- Consent Manager enforces separate realms per audience (staff, partner, subject/beneficiary).
- Browser-side clients use PKCE (RFC 7636) instead of a client secret — AWE's staff SPA uses `awe-staff` public PKCE client; server-side Keycloak API calls use a separate confidential client (`awe-admin-resolver`).
- Keycloak advanced security features: password strength policies, brute-force account lockout, MFA via OTP ([[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]]).

**Deployment-level controls:**

- **Istio mTLS** — registry-to-CM transport and cluster-internal service communication are secured at the network layer without application-layer changes.
- **ClamAV virus scanning** — incoming HTTP traffic routes through Clammit/ClamAV before reaching application services ([[source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic]]).
- **SoftHSM** — hardware security module support for digital credential signing operations (via `softhsm` dependency from `mosip.github.io/mosip-helm` in commons-base chart).
- **Garage (in-cluster S3-compatible storage)** — on-premise object storage chosen deliberately; avoids cloud provider data residency and sovereignty concerns.
- **OpenTelemetry + Grafana Loki with PII redaction** — the log pipeline strips PII before shipping to Loki ([[source-gitbook-deployment-deployment-guide-view-system-logs-in-grafana-loki]]).

**Consent data model security:**

Partner signing keys are stored exclusively in Partner Management, never in the Consent Manager's tables. The CM's own signing key lives in a `.p12` PKCS#12 keystore. Consent receipts are CM-signed JWS documents; partners can prove consent without calling the CM at verification time.

## Variants and decisions

**Known gaps in current sources:** PBMS re-test left 2 of 15 vulnerabilities open (carried to backlog). Social Registry severity breakdown details are truncated in the available summary. Encryption-at-rest for PostgreSQL and Garage is not explicitly documented in ingested sources — present in the platform but sources were not available to cite directly.

**Audit Manager in-process queue risk:** Events held only in the in-process asyncio queue (after HTTP 202 but before Kafka) are lost on a hard pod crash. This is the documented tradeoff for keeping audit writes off the hot path. Events that reach Kafka are durable.

## Related concepts

- [[concept-openg2p-platform]] — the broader platform context
- [[concept-openg2p-deployment]] — Istio, ClamAV, HSM deployment controls
- [[concept-approval-workflow]] — AWE's immutable decision log as audit trail
- [[concept-consent-management]] — the data-sharing enforcement service
