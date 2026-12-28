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
  - concept-partner-signing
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
updated: 2026-12-28T00:00:00.000Z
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
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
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

**Audit Manager** ([[entity-audit-manager]]) — Immutable, time-partitioned PostgreSQL audit event log with 7-year default retention (84 months configurable). Every module posts CloudEvents over HTTP (202 Accepted fire-and-forget); Kafka is the durable boundary — events that reach Kafka survive pod restarts; idempotent inserts on (`id`, `occurred_at`) prevent replay duplicates. The `/config` endpoint deliberately excludes secrets and bootstrap URLs from its non-sensitive tunables snapshot. Kafka partition count governs the HPA ceiling (one consumer per replica, one partition per consumer in group).

**Consent Manager** ([[entity-consent-manager]]) — Policy Decision Point (PDP) for all outbound data sharing. Registries call `POST /consent/v1/validate` before releasing subject data; the CM evaluates the partner-signed JWS or stored consent artefact against Partner Management policies and returns a permit or deny with reason code and effective data scopes. The public JWKS endpoint (`/.well-known/jwks.json`) enables offline consent token verification without a CM network dependency. The CM is itself a keyholder: it holds a `.p12` PKCS#12 keystore for signing consent receipts and Exchange consent tokens.

**AWE** ([[entity-awe]]) — Approval Workflow Engine enforces human oversight before any registry record change takes effect. Decisions are immutable once written (`approval_decision` table). Policy changes are version-pinned: in-flight requests remain governed by the policy version active at submission. All AWE mutations require `AWE_ADMIN` Bearer token; admin and ops actions are recorded in the `audit_action` table with before/after snapshots.

**Identity and access control:**

- All staff and partner APIs use Keycloak Bearer token authentication with RBAC.
- AWE enforces `AWE_ADMIN` / `AWE_VIEWER` roles extracted from token claims.
- Consent Manager enforces separate realms per audience (staff, partner, subject/beneficiary).
- Browser-side clients use PKCE (RFC 7636) instead of a client secret — AWE's staff SPA uses `awe-staff`, a public Keycloak PKCE client. Server-side Keycloak API calls use a separate confidential client (`awe-admin-resolver`) with scoped realm-management roles (`view-users`, `view-clients`, `query-groups`).
- Keycloak can be configured for advanced security: password strength policies, brute-force account lockout, and OTP-based MFA ([[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]]).

**Partner request authentication:**

All partner API calls are authenticated via asymmetric key signing (RSA-2048 JWS) — a bearer token alone is insufficient. Partner public keys are stored exclusively in Partner Management; no service stores partner keys locally. See [[concept-partner-signing]] for the full mechanism including the three verification backends (partner-mgmt, keymanager, local).

**Deployment-level security controls:**

- **Istio mTLS**: All in-cluster service-to-service traffic is encrypted. The Audit Manager ingest surface is exposed only inside the cluster; external traffic cannot reach it without passing through the Istio VirtualService.
- **ClamAV virus scanning**: HTTP ingress traffic is routed through Clammit (ClamAV proxy) before reaching application pods ([[source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic]]).
- **SoftHSM**: Hardware security module support (MOSIP Keymanager compatibility) for credential signing operations, provisioned in `commons-base`.
- **PII-redacted logs**: OpenTelemetry + Grafana Loki pipeline with a PII redaction step before logs are persisted ([[source-gitbook-deployment-deployment-guide-view-system-logs-in-grafana-loki]]). PII never reaches the log store.
- **Garage object storage**: In-cluster S3-compatible store (Garage) instead of cloud-managed storage, eliminating external service dependencies for sensitive document storage.

**Infrastructure security:**

- **VPN**: IPSec VPN (StrongSwan) for secure tunnelling from the cluster to external systems ([[source-gitbook-deployment-deployment-guide-configure-ipsec-vpn-strongswan]]).
- **Air-gapped deployment**: Complete installation without internet access via a local GitLab mirror ([[source-gitbook-deployment-deployment-guide-air-gapped-deployment-setup-using-gitlab]]).
- **etcd backup**: RKE2 automatic etcd snapshots (every 12 hours, retaining the last 5) plus on-demand snapshots ([[source-gitbook-deployment-deployment-guide-etcd-backup-and-restore]]).
- **PostgreSQL backup**: Barman streaming replication backup ([[source-gitbook-deployment-deployment-guide-implement-backup-with-barman]]).

## Variants and decisions

**With or without Consent Manager:** Consent enforcement is optional per registry. The Agents Registry deploys without consent enforcement because agents are institutional records rather than user-consented beneficiary data. Partner signature validation can be kept on independently of consent enforcement — the two controls are orthogonal.

**Partner signature backend options:** Registries offer three partner signature verification backends: `partner-mgmt` (recommended — live call to Partner Management), `keymanager` (MOSIP Keymanager compatibility), or `local` (keys seeded in the registry database, testing only). See [[concept-partner-signing]].

**ClamAV as an optional add-on:** ClamAV/Clammit is documented as an operator-added layer, not installed by default with commons. Operators provision it on top of the standard deployment stack.

**Keycloak MFA:** OTP-based MFA is configurable but not enforced by default. Brute-force protection and password policies are configurable via the Keycloak admin console.

## Related concepts

- [[concept-openg2p-platform]] — the product context that this security posture protects
- [[concept-openg2p-deployment]] — the deployment-level controls that implement parts of this posture
- [[concept-partner-signing]] — the asymmetric key signing mechanism for partner authentication
- [[concept-approval-workflow]] — the AWE-based human oversight approval control
- [[concept-consent-management]] — the PDP-based data sharing consent control
- [[entity-audit-manager]] — immutable audit event log service
- [[entity-awe]] — approval workflow engine
- [[entity-consent-manager]] — consent policy decision point
- [[entity-commons]] — shared infrastructure including Keycloak and SoftHSM
