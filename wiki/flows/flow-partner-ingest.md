---
title: Partner Ingest Flow
type: flow
slug: flow-partner-ingest
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-partner.json
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - concept-partner-ingest-pipeline
tags:
  - registry
  - ingestion
  - partner-api
  - async
  - gen2
  - flow
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/docs/openapi/openapi-partner.json
---
## Trigger

An external partner (government agency, NGO, peer registry) submits a payload via:

```
POST /partner/ingest_data?data_model=<id>
```

exposed by [[entity-openg2p-registry-gen2-apis]] (Partner API service). The `data_model` query parameter selects the classification, enrichment, and transformation pipeline to apply. A single endpoint serves all partners; per-partner behaviour is config-driven, not URL-driven. There is no scheduled or event-driven trigger — the flow is always partner-initiated.

## Steps

The flow is a two-stage asynchronous pipeline. The HTTP request returns as soon as Stage 0 completes; Stages 1 and 2 run in the background.

**Stage 0 — Receive (synchronous, in API process).** [[entity-openg2p-registry-gen2-apis]] handles the POST. It iterates `IncomingModelSignaturePatterns` to identify the partner and validate the request signature for the supplied `data_model`. On success it writes one row to `IncomingRawData` (header, `status = PENDING`) plus one row to `IncomingRawDataPayload` (raw body) and returns to the caller. No business logic runs in this stage.

**Stage 1 — Classify and (optionally) enrich (async, in Celery worker).** A Beat task in [[entity-openg2p-registry-gen2-celery]] polls `IncomingRawData` for `PENDING` rows and emits an `ingest_id` token to the Worker queue. A stage-1 Worker handler in [[entity-openg2p-registry-gen2-core]] picks up the token: it consults `IncomingModelSemanticPatterns` to resolve `(data_model_id) → (register_id, operation_id)`, then checks `IncomingPayloadEnricher` for an entry matching `(data_model_id, register_id, operation_id)`. If an enricher exists, it runs and the enriched payload is persisted to `IncomingEnrichedDataPayload`; if not, the raw payload is used directly. The Worker writes one row to `IncomingClassifiedData` (`status = PENDING`, references the classified payload) and flips the original `IncomingRawData.status = PROCESSED`.

**Stage 2 — Transform and dispatch (async, in Celery worker).** A second Beat task polls `IncomingClassifiedData` for `PENDING` rows and emits an `ingest_id` token to the Worker queue. A stage-2 Worker handler looks up `IncomingTemplate` for `(data_model, register, operation)`, applies the template to map the classified payload to OpenG2P schema, and calls the **Changerequest Controller Service** (downstream — owned by [[entity-openg2p-registry-gen2-core]]) to enter the result into the registry's universal write gate. The Change Request follows its own auto-approve-or-review lifecycle from there; it is no longer this flow.

The terminal state of `IncomingClassifiedData` after stage 2 is not described in the available source — an admin should confirm whether a `PROCESSED` / `FAILED` state is set or the row is left in `PENDING` after dispatch.

## State transitions

```
IncomingRawData         IncomingClassifiedData     downstream
─────────────────       ──────────────────────     ──────────
PENDING                                                                    [Stage 0: API write]
   │
   ▼ (Stage 1 picks up)
PROCESSED               PENDING                                            [Stage 1: classify/enrich]
                           │
                           ▼ (Stage 2 picks up)
                        ?                          ChangeRequest created   [Stage 2: transform → dispatch]
```

Side tables written along the way: `IncomingRawDataPayload` (Stage 0), `IncomingEnrichedDataPayload` (Stage 1, only when an enricher applies). `IncomingModelSignaturePatterns`, `IncomingModelSemanticPatterns`, `IncomingPayloadEnricher`, and `IncomingTemplate` are read-only configuration tables consulted at the relevant stages.

After dispatch, the resulting Change Request enters its own state machine (`CREATED` → `APPROVED` / `REJECTED`) inside [[entity-openg2p-registry-gen2-core]]; the partner-ingest flow ends at the dispatch boundary.

## Failure modes

- **Bad signature at Stage 0.** Request rejected synchronously; nothing written to staging. The partner sees an HTTP error.
- **Unknown `data_model` at Stage 0.** No matching `IncomingModelSignaturePatterns` row → request rejected synchronously. Onboarding a new partner means inserting that row first.
- **Enricher failure at Stage 1.** Payload remains in `IncomingRawData.status = PENDING` (transition not made). Beat re-emits on the next tick; the Worker retries. There is no documented dead-letter path in the available sources — repeated failures stay in the queue.
- **Template lookup miss at Stage 2.** No `IncomingTemplate` for `(data_model, register, operation)` → Stage-2 Worker cannot transform. `IncomingClassifiedData` stays `PENDING`; Beat keeps re-emitting. This is recoverable by inserting the missing template row.
- **Changerequest Controller Service unreachable at Stage 2.** Stage-2 Worker fails dispatch; `IncomingClassifiedData` stays `PENDING`. Recoverable via Celery retry once downstream is healthy.
- **Stage independence.** Because each stage has its own queue and Worker, a Stage-2 outage does not block Stage-1 progress on subsequent records — payloads continue to land in `IncomingClassifiedData` and accumulate there until Stage 2 recovers.

## Variants

- **Enricher present vs. absent.** When `IncomingPayloadEnricher` matches, the payload passes through `IncomingEnrichedDataPayload` before classification completes; otherwise the raw payload is used directly. No code path difference at the API layer or downstream — purely a Stage-1 internal branch.
- **Auto-approve vs. human-review Change Request.** Once the flow dispatches into the Change Request workflow, the partner may be configured for auto-approval (trusted source, skip staff review) or for staff review. This decision lives downstream and is not part of this flow.
- **DCI sync-search is a sibling, not a variant.** `POST /dci/registry/sync/search` is the *read* counterpart for DCI-compliant consumers. It is not a variant of this flow — it has its own envelope protocol and does not produce Change Requests. See [[concept-partner-ingest-pipeline]] for the relationship.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-core/README.md` — canonical narrative of the two-stage pipeline, all eight staging tables, and the Beat/Worker split.
- `raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-partner.json` — `POST /partner/ingest_data` request/response schemas; `data_model` query param contract.
- `raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py` — `?data_model=` dispatch logic at Stage 0.
- [[entity-openg2p-registry-gen2-core]] § State and lifecycle — the `IncomingRawData` and `IncomingClassifiedData` state machines as read out of the source.
- [[entity-openg2p-registry-gen2-core]] § State and lifecycle (Change Request lifecycle) — what happens after Stage 2 hands off.
