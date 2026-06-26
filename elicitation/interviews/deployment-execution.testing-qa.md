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

**Q1. At what RPS and latency-percentile threshold do you consider the Registry load test a pass versus a fail — and has that bar ever changed between a pilot deployment and a national-scale one?**

_Answer:_ 

**Q2. Walk me through the exact ordered sequence of test categories you run before a Registry go-live: what fires first, what gate must clear before the next stage begins, and who signs off at the end?**

_Answer:_ 

**Q3. What specific Registry failures has pre-go-live load or functional testing actually caught that would have surfaced only in production — what was the symptom, the root cause, and the fix?**

_Answer:_ 

**Q4. How do you generate test data at scale for Registry load runs: at what enrollment volume do you switch from synthetic to production-mirror data, and what does the seeding procedure look like for each?**

_Answer:_ 

**Q5. How do you stress-test the deduplication and MOSIP ID-resolution path under load before go-live — what request shape do you use, what does a failure look like there, and have you ever had to tune anything as a result?**

_Answer:_ 

**Q6. Is a rollback drill or cut-over reversal included in your pre-go-live test plan, and if so, what does it cover and at what point in the campaign does it run?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **scale**.

## Artifacts to attach (worth more than memory)

- [ ] a test plan + load-test results from a real deployment

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=deployment-execution.testing-qa area=deployment-execution priority=5 tacit=true -->
