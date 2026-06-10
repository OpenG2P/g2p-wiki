# Interview guide — `identity-access.national-id-integration`

> **Area:** Identity & access (Keycloak + national ID)  ·  **Status:** partial  ·  **Priority:** 5  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is the country's foundational ID (MOSIP / eSignet / Fayda / Aadhaar / PHILSYS) integrated for verification?**

_Why it matters:_ Per-country, high-variation, central to onboarding beneficiaries.

_Varies by:_ country, id-system

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-detailed-design]]** (confidence: high) — This document is the detailed feature design for Registrant Authentication in Registry Gen2 — a staff-facilitated flow that authenticates a registrant (farmer, disabled person, vehicle owner, etc.) against a configured OIDC/OAuth2.0 provider and stores a long-lived authentication proof in the registry database. The feature reuses IAM core libraries (`OidcClient`, `TokenValidatorService`, adapter pattern) as a dependency but operates entirely independently of user login: authentication is tied to
- **[[source-sites-post-openg2p-at-mosip-connect-2026]]** (confidence: high) — OpenG2P participated in the 3rd edition of MOSIP Connect 2026 in Rabat, Morocco, engaging across multiple sessions including a DPG Spotlight presentation by CTO Puneet Joshi on OpenG2P's modular open-source offerings and country adoptions. A dedicated "OpenG2P 101" workshop demonstrated portals, dashboards, and interoperability capabilities to partners and potential adopters. An Agriculture Use Case panel highlighted Ethiopia's Farmer Registry as a core layer of the AgriStack, emphasising linkag
- **[[source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-readme]]** (confidence: high) — This document describes the 11-step OIDC Authorization Code flow used to authenticate a registrant via a front-end widget embedded in the Registry. The Registry server (not the widget) owns the authentication transaction, generating PKCE parameters (`code_verifier`, `code_challenge`) and a `nonce`, storing them in Redis keyed by `state`. After the IdP authenticates the registrant and returns an authorization code, the Registry server-side callback exchanges the code for tokens, validates the ID 

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. "Walk me through a deployment where the national ID system did NOT speak standard OIDC — what protocol or envelope did it use instead, and what did you have to build or patch in the Registry adapter layer to handle it?**

_Answer:_ 

**Q2. "For MOSIP/eSignet deployments specifically: what eSignet configuration values (ACR values, scope strings, UI theming endpoint) have varied site-to-site, and at what point in the integration do you discover a mismatch — config time, first auth attempt, or token validation?**

_Answer:_ 

**Q3. "When the national ID backend is unreachable or rate-limited mid-registration session, what does the Registry do with the pending OIDC state in Redis — does it expire cleanly, does the staff operator have to manually abandon the session, and have you seen this cause duplicate or orphaned records?**

_Answer:_ 

**Q4. "What is the minimum set of claims you must receive in the ID token for the auth proof to be accepted by the Registry, and which countries have required you to fall back to a different claim (sub vs. national-id number vs. a custom attribute) because the canonical claim was absent or formatted differently?**

_Answer:_ 

**Q5. "When a country operates a custom national ID system that is not MOSIP (e.g., Aadhaar, PHILSYS), what integration path have you used — wrap it in an eSignet facade, deploy a thin OIDC proxy, or configure a bespoke adapter — and what drove that choice?**

_Answer:_ 

**Q6. "At what point do you decide a country's ID system is too unreliable to use as a hard gate on registration (blocking without a valid auth token) versus a soft gate (record created but flagged unverified) — is there a formal threshold or is it decided per-deployment?**

_Answer:_ 

**Q7. "What has broken in production after a national ID system upgraded its token format or rotated its signing keys, how did you detect it (alert, user complaint, silent failure), and what is the recovery procedure without losing in-flight registration sessions?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **country, id-system**.

## Artifacts to attach (worth more than memory)

- [ ] a national-ID integration config + sequence from a real site

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=identity-access.national-id-integration area=identity-access priority=5 tacit=true -->
