# Interview guide — `grm-ops.triage-resolve`

> **Area:** Grievance & case management  ·  **Status:** partial  ·  **Priority:** 21  ·  **Tacit:** no
> _Generated 2026-07-21 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How does an operator triage, assign, resolve, and close a grievance case?**

_Why it matters:_ The case lifecycle is the operator's core GRM workflow.

_Varies by:_ role

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-sla-escalation]]** (confidence: high) — This how-to guide describes how to configure SLA (Service Level Agreement) breach behaviour on a stage within an Approval Workflow Engine policy version. An operator sets an SLA duration in hours and selects one of four breach actions: notify, auto-approve, auto-reject, or escalate. The escalate option reveals an additional rule block for adding approvers who take over when the deadline passes. The SLA monitor runs on a configurable interval (default 300 seconds) and fires the breach action once
- **[[source-gitbook-products-g2p-bridge-tech-guides-address-resolver-readme]]** (confidence: high) — The financial address resolver is a pluggable connector layer inside G2P Bridge responsible for translating beneficiary IDs into financial addresses (FA) that disbursements can be routed to. It defines a single async `MapperInterface.resolve()` method that accepts a list of beneficiary IDs and returns structured resolution results. The reference implementation — `SPARMapper` — delegates to the SPAR Mapper API over HTTP, handling request/response format translation between the bridge's internal s
- **[[source-gdrive-sheet-1obbcjhrd7clkqm5uptc-5lqfzabgin0o3w-tmijmzig]]** (confidence: high) — This spreadsheet contains raw performance benchmark data for the SPAR Mapper Resolve API, measuring throughput and latency under varying load conditions. Rows vary two independent parameters — records per request (1,000 to 20,000) and concurrent users (1 to 8) — and record six resource and performance metrics: mapper CPU, mapper memory, Postgres CPU, Postgres memory, requests per second, and response times (average, 95th, 99th percentile). The data reveals that the mapper process saturates at ap

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. What SLAs and escalation paths govern grievance handling in practice?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **role**.

## Artifacts to attach (worth more than memory)

- [ ] a grievance-handling SOP with SLA/escalation

## Why this surfaced (evidence)

- _(research-queue)_ ---
- _(research-queue)_ Resolved
- _(contradictions)_ ---
- _(contradictions)_ Resolved` and add a `Resolved:` line with date + notes.
- _(contradictions)_ registry-celery-broker-redis-vs-rabbitmq
- _(contradictions)_ Resolved

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=grm-ops.triage-resolve area=grm-ops priority=21 tacit=false -->
