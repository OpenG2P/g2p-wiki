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

**Q1. When you onboard a new partner feed end-to-end, what database records must you insert, in what order, and which missing record causes the most opaque failure if you forget it?**

_Answer:_ 

**Q2. How does partner signature verification work in practice — what credential format is provisioned, where is it stored, and what is the exact runtime symptom when a signature check fails (HTTP status, log line, Celery error)?**

_Answer:_ 

**Q3. Where does the field mapping from a partner's payload schema to the registry intake form schema live — which table or config file — and what do you do when a required intake form field has no counterpart in the partner's payload?**

_Answer:_ 

**Q4. When the classification worker cannot determine ADD versus UPDATE for a record, what state does that record enter, how does an operator find it, and what is the manual resolution procedure?**

_Answer:_ 

**Q5. What Celery Beat settings — polling interval, worker concurrency, batch size — have you had to change for a high-volume partner feed, and what observable metric (queue depth, lag, error rate) told you the defaults were wrong?**

_Answer:_ 

**Q6. When a partner changes their payload schema mid-deployment, what is the minimum set of config changes to handle both old and new payloads without restarting the pipeline or losing in-flight records?**

_Answer:_ 

**Q7. How does the onboarding config differ between a DCI-envelope partner, a national-standard partner, and a custom-format partner — which config blocks are identical and which are format-specific?**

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
