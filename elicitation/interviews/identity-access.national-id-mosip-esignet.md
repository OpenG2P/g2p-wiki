# Interview guide — `identity-access.national-id-mosip-esignet`

> **Area:** Identity & access (Keycloak + national ID)  ·  **Status:** partial  ·  **Priority:** 10  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is the MOSIP + eSignet stack integrated for authentication and KYC?**

_Why it matters:_ The most common foundational-ID stack OpenG2P integrates with; intricate and version-sensitive.

_Varies by:_ country, id-system, version

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-detailed-design]]** (confidence: high) — This document is the detailed feature design for Registrant Authentication in Registry Gen2 — a staff-facilitated flow that authenticates a registrant (farmer, disabled person, vehicle owner, etc.) against a configured OIDC/OAuth2.0 provider and stores a long-lived authentication proof in the registry database. The feature reuses IAM core libraries (`OidcClient`, `TokenValidatorService`, adapter pattern) as a dependency but operates entirely independently of user login: authentication is tied to
- **[[source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-readme]]** (confidence: high) — This document describes the 11-step OIDC Authorization Code flow used to authenticate a registrant via a front-end widget embedded in the Registry. The Registry server (not the widget) owns the authentication transaction, generating PKCE parameters (`code_verifier`, `code_challenge`) and a `nonce`, storing them in Redis keyed by `state`. After the IdP authenticates the registrant and returns an authorization code, the Registry server-side callback exchanges the code for tokens, validates the ID 
- **[[source-gitbook-staff-portal-authentication-staff-portal]]** (confidence: high) — The Staff Portal delegates all authentication to a centralized IAM service rather than handling OAuth flows directly. When a user accesses the portal, it calls an IAM endpoint to initiate an authentication transaction, receives a Keycloak redirect URL from IAM, and sends the user there. Keycloak handles the credential exchange and returns an authorization code to IAM, which completes the token exchange and establishes a session before redirecting the user back to the portal. This design centrali

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. "When you register OpenG2P as an OIDC relying party in eSignet, what exact client metadata do you configure (scopes, ACR values, redirect URIs, key type), and which of those settings have caused silent failures when wrong — specifically, which one causes eSignet to return a code that then fails token exchange on the OpenG2P side?**

_Answer:_ 

**Q2. "What is the Redis TTL you set for the PKCE state/nonce entries, and at what real-world latency (slow biometric device, network lag) have you seen the state expire mid-flow — and what does the registrant and staff officer see when that happens?**

_Answer:_ 

**Q3. "Walk through the KYC claims your site actually requests from eSignet: which claims are mandatory for your use case, which ones eSignet returns but OpenG2P ignores, and how do you map a returned claim (e.g., 'dateOfBirth') to the registry data model when the field names don't match?**

_Answer:_ 

**Q4. "Which MOSIP/eSignet version combinations have you run in production, and for each major version boundary you've crossed, what was the one configuration or API change that broke the integration and required a code or config patch on the OpenG2P side?**

_Answer:_ 

**Q5. "When eSignet is unreachable during a staff-facilitated authentication session — network partition, maintenance window — what is the exact failure mode the staff officer sees, is there any fallback or queue, and how do you recover in-flight sessions that were mid-flow?**

_Answer:_ 

**Q6. "For the stored authentication proof written to the registry database after a successful OIDC callback: what fields does it contain, what is its expiry policy, and under what conditions does a downstream process (benefit enrollment, deduplication) reject a registrant because the proof is stale or missing?**

_Answer:_ 

**Q7. "How does eSignet client registration and key-pair management differ between a MOSIP sandbox deployment and a national production MOSIP — specifically, who provisions the client ID and private key, where is the private key stored in the OpenG2P deployment, and has key rotation ever caused an outage?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **country, id-system, version**.

## Artifacts to attach (worth more than memory)

- [ ] a sanitised eSignet/MOSIP client + OIDC config from a real site

## Why this surfaced (evidence)

- _(research-queue)_ tables-version-history

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=identity-access.national-id-mosip-esignet area=identity-access priority=10 tacit=true -->
