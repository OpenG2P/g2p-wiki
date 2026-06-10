# Interview guide — `integrations.partner-ingest`

> **Area:** Integrations (partner ingest, DCI, notifications, ODK)  ·  **Status:** partial  ·  **Priority:** 12  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How are partner data feeds onboarded (signature patterns, data models, ingest pipeline)?**

_Why it matters:_ Primary inbound data path for many registries.

_Varies by:_ integration

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-registry-features-ingestion-pipeline]]** (confidence: high) — The Registry Gen2 ingestion pipeline accepts data from two entry points: an external partner API (`POST /partner/ingest_data`) and an internal staff portal endpoint (`POST /input-mechanism-data/ingest-data`). Submitted payloads pass through classification, optional enrichment, and transformation stages before becoming intake form submissions (ADD) or change requests (UPDATE). Classification can be bypassed by supplying both `register_id` and `intake_form_id` upfront. A `correlation_id` ties all 
- **[[source-gitbook-products-registry-registry-design-partner-apis]]** (confidence: low) — This page is a stub marked explicitly as "under development." It declares an intent to document the Partner API design for external system integration with the Registry, including an ingestion endpoint, a DCI search endpoint, authentication and signature verification, and error handling. No content has been filled in yet; only section headings and a placeholder notice are present.
- **[[source-gitbook-products-registry-registry-design-ingestion-pipeline]]** (confidence: high) — The ingestion pipeline receives data from external partner systems, classifies and transforms payloads, and creates change requests or intake form submissions in the registry. Processing is fully asynchronous: the FastAPI ingest handler stores raw payloads immediately and returns a `correlation_id`; Celery Beat producers then poll DB status fields to dispatch classification, transformation, and ingestion workers in sequence. The pipeline supports multiple interoperability standards (DCI, nationa

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. ["What exact database or config records must you insert — tables, mandatory fields, and their order — to register a new partner feed before the first payload can be processed?", "Walk through signature verification setup for a new partner: where are public keys stored, in what format, how is a key registered, and what is the observable failure when a key is missing or expired?", "How do you configure the field mapping from a partner's payload schema to the registry's intake form fields — what is the table or file, who owns it, and what happens operationally when a partner adds or renames a field mid-integration?", "What condition or threshold leads you to tell a partner to include register_id and intake_form_id upfront rather than letting the classification worker run — and have you seen cases where the wrong choice caused problems?", "When a correlation_id goes silent and no status transition fires, what are the two or three most common root causes you have seen, and what is the exact sequence of queries or log checks you use to identify which Celery worker is stuck?", "At what queue depth or processing lag do you tune Celery Beat polling intervals or add workers, and what is the earliest signal in your monitoring that the pipeline is falling behind a partner's send rate?", "What configuration fields actually differ between onboarding a DCI-compliant partner feed and a national or custom-standard feed — and is there a shared base config template you start from, or do you build each from scratch?"]**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **integration**.

## Artifacts to attach (worth more than memory)

- [ ] a real set of ingest signature/semantic/template rows

## Why this surfaced (evidence)

- _(research-queue)_ ---
- _(research-queue)_ tables-version-history
- _(contradictions)_ registry-base-platform-api-surface-count

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=integrations.partner-ingest area=integrations priority=12 tacit=true -->
