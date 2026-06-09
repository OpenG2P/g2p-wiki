# Interview guide — `integrations.partner-ingest`

> **Area:** Integrations (partner ingest, DCI, notifications, ODK)  ·  **Status:** partial  ·  **Priority:** 21  ·  **Tacit:** yes
> _Generated 2026-06-09 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How are partner data feeds onboarded (signature patterns, data models, ingest pipeline)?**

_Why it matters:_ Primary inbound data path for many registries.

_Varies by:_ integration

## What the wiki already knows (don't re-explain this)

- **[[flow-partner-ingest]]** (confidence: medium) — An external partner (government agency, NGO, peer registry) submits a payload via:
- **[[entity-openg2p-registry-gen2-core]]** (confidence: low) — `openg2p-registry-gen2-core` is the second-generation ingestion engine for the OpenG2P registry. It receives raw beneficiary data from partner systems, classifies and enriches it against configured semantic patterns, and ultimately persists it into the OpenG2P registry through the Changerequest Controller. The repository defines the shared pipeline stages — raw intake, classification, enrichment, and template-driven transformation — that are used across all Gen2 registry deployments.
- **[[source-gitbook-products-registry-registry-design-partner-apis]]** (confidence: low) — This page is a placeholder describing the planned design of the Partner API surface for external system integration with the OpenG2P Registry. The page outlines four intended sections — ingestion endpoint, DCI search endpoint, authentication and signature verification, and error handling — but contains no substantive content in any of them. The page is explicitly marked as under development.

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Walk through onboarding a real partner feed and the config you had to insert.**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **integration**.

## Artifacts to attach (worth more than memory)

- [ ] a real set of ingest signature/semantic/template rows

## Why this surfaced (evidence)

- _(research-queue)_ ---
- _(research-queue)_ tables-version-history
- _(contradictions)_ gen2-core-deployed-service-vs-library
- _(contradictions)_ partner-api-owning-repo-gen2-core-vs-gen2-apis
- _(contradictions)_ farmer-registry-service-count-vs-base-topology
- _(contradictions)_ partner-api-owner-core-vs-apis

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=integrations.partner-ingest area=integrations priority=21 tacit=true -->
