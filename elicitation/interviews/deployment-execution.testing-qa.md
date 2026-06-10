# Interview guide — `deployment-execution.testing-qa`

> **Area:** Deployment execution & automation  ·  **Status:** partial  ·  **Priority:** 5  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is the Registry deployment tested before go-live (functional, performance, load)?**

_Why it matters:_ A whole QA discipline (OpenG2P ships test and load-test repos); skipping it is a top cause of pilot failure.

_Varies by:_ scale

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-platform-platform-services-audit-manager-testing]]** (confidence: high) — The Audit Manager ships three test layers: pure Python/Pydantic unit tests (no infrastructure, ~30 tests, sub-second), an end-to-end smoke test that posts sample events against a live `docker compose` stack and verifies Kafka-to-Postgres settlement including idempotency, and a concurrent load test that sends N events with C workers and confirms zero-drop delivery. A Postman collection covering all service endpoints and event shapes is also provided, with built-in assertion scripts for use with t
- **[[source-gitbook-platform-platform-services-approval-workflow-engine-testing]]** (confidence: high) — The document describes a hermetic pytest smoke-test suite for the Approval Workflow Engine (AWE). Tests run entirely in-process using an in-memory SQLite database (via `aiosqlite`) and an in-process ASGI transport, with no Docker, Postgres, Keycloak, or network dependencies; the full suite completes in approximately one second. Five test modules cover service health endpoints, policy CRUD and lifecycle, end-to-end approval request flows, HMAC webhook signing, and SLA expiry monitoring. An option
- **[[source-gitbook-platform-platform-services-id-generator-testing]]** (confidence: high) — The ID Generator service is tested exclusively via API-level integration tests executed against a running service instance — no unit tests or mocks. Tests are organised into five ordered categories: API contract, filters, exhaustive (draining smallest ID types to verify uniqueness), exhaustion (verifying correct error codes post-drain), and performance (response-time percentiles). The test framework auto-discovers ID type names and lengths from the live service's config endpoint at session start

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. ["When you run load tests against the Registry before go-live, what specific throughput and latency numbers are you targeting — records ingested per minute, concurrent search users, deduplication throughput, search p95 latency — and at what result do you decide to resize infrastructure rather than proceed?", "What end-to-end scenarios are on your mandatory pre-go-live checklist for the Registry (e.g., full partner-ingest → deduplication → approval → beneficiary-record-visible-in-portal flow)? Which of those have actually blocked or delayed a go-live when they failed?", "What test dataset size and composition do you use for Registry load and functional tests — synthetic generated data, anonymized production samples, or minimal fixture sets — and has your dataset choice ever hidden a problem that only surfaced in production?", "At what beneficiary-count threshold do you change your pre-go-live testing approach: different tooling, longer soak duration, additional partitions, or stricter pass/fail criteria? Walk me through the difference between a 50 000-record pilot test plan and a 5 000 000-record national one.", "Which parts of the Registry stack have most often been the bottleneck under load — deduplication jobs, Postgres connection pool, Kafka consumer lag, search API, something else — what was the observable symptom, and how did you fix it?", "How do you make the go/no-go call for a Registry go-live: who reviews the QA results, what artifacts (test reports, Grafana screenshots, SLA sheets) are required, and what's the minimum bar a result must clear before you will sign off?"]**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **scale**.

## Artifacts to attach (worth more than memory)

- [ ] a test plan + load-test results from a real deployment

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=deployment-execution.testing-qa area=deployment-execution priority=5 tacit=true -->
