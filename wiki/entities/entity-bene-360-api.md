---
title: Beneficiary 360 API — JSON-LD Context and JSON Schemas
type: entity
slug: entity-bene-360-api
commit_sha: 08e7e34d2e0139ba148f450f70b9d677ba58a9d8
sources:
  - raw/repos/bene-360-api/README.md
related: []
tags:
  - api-schema
  - json-ld
  - beneficiary
  - aggregation
  - cross-system
  - schema-contract
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/bene-360-api/blob/08e7e34d2e0139ba148f450f70b9d677ba58a9d8/README.md
input_hash: 53937808b286c181b314f519a329c7db18a5334d397f55f42571b084d6151ccc
---
## Purpose

`bene-360-api` is a **schema-only package** — no runtime service, no backend code. It defines the contract for a cross-system beneficiary aggregation API: given a Foundational ID and a `Timeframe`, return a single consolidated view spanning an open-ended number of Registries (Registry-Platform), Programs (PBMS), and Disbursement processing (G2P-Bridge). The repo ships four files: a JSON-LD `@context`, a request JSON Schema, a response JSON Schema, and a validated example response. The intent is schema-first design — the contract is published and verifiable before any implementation is built or wired.

## Public surface

No HTTP endpoints are defined in this repository. The surface is the **schema contract itself**:

- `request.schema.json` — three required fields (`@context`, `foundationalId`, `timeframe`) plus three optional escape hatches (`asOfDate`, `sections`, `registryFilter`). `timeframe` is a closed 3-value enum (`Timeframe-Short` / `Timeframe-Medium` / `Timeframe-Long`); `sections` lets callers request partial fan-outs for cheaper calls.
- `response.schema.json` — four top-level sections (`registries[]`, `programs[]`, `bridgeProcessing[]`, `meta`). Recursive `$defs` power an arbitrary-depth register/table hierarchy. Full structure in `raw/repos/bene-360-api/response.schema.json`.
- `context.jsonld` — maps every response field to a URI under one of four vocabularies: `ben:` (Beneficiary-360-native), `reg:` (Registry-Platform), `pbms:` (PBMS), `bridge:` (G2P-Bridge), so the payload is also valid linked data.

The example instance (`example-response.jsonld`) was validated against both `response.schema.json` (Draft 2020-12) and `context.jsonld` expansion at authoring time.

## Data model

This repo owns no database tables — it owns the **response envelope contract**. Four logical sections:

- `registries[]` — one entry per Registry the beneficiary appears in. Each entry carries open-string `registryCode`/`registryName` (not an enum), plus `registers[]` with a recursive `tables[]` tree. The *payload* of each register/table is an open `attributes` object (`additionalProperties: true`), so arbitrary per-registry fields flow through without schema changes.
- `programs[]` — one entry per Program, with `enrolments[]` (ordered most-recent-first by `listDate`, preserving re-enrolment history) and `disbursements[]` (one entry per disbursement cycle/envelope).
- `bridgeProcessing[]` — **flat, top-level**, keyed by `disbursementEnvelopeId`. Kept out of `programs[].disbursements[]` nesting because one envelope is shared across many beneficiaries; a join by `disbursementEnvelopeId` avoids duplicating envelope data per beneficiary line. Each entry's `workflow` is a discriminated union (`GoodsWorkflow` / `DigitalCashWorkflow` / `PhysicalCashWorkflow`) matching the actual `g2p-bridge` model variants.
- `meta.warnings[]` — partial/degraded response signals. Any source system that failed or timed out is reported here rather than failing the whole call.

## Rationale

**Schema-first, schema-only repo**: The contract is decoupled from any implementation so multiple services or adapters can be validated against the same artifact. This is unusual in the OpenG2P stack, where most repos are runtime modules.

**Open envelope + open attributes**: The schema pins the structural *envelope* (which registry, which register/table, its status and position in the hierarchy) and leaves the field *payload* open (`attributes: additionalProperties: true`, `@type: "@json"` in JSON-LD). This is the deliberate extensibility mechanism — a new registry type or new fields within an existing register require zero schema change.

**Flat `bridgeProcessing[]`**: Embedding processing details inside each `disbursements[]` line would duplicate the same envelope object once per beneficiary. Keeping it flat and joining by `disbursementEnvelopeId` mirrors the actual normalized model in `g2p-bridge`.

**Partial 200 over all-or-nothing failure**: A fan-out across an unbounded set of downstream registries and programs cannot guarantee all-or-nothing success. The `meta.warnings[]` pattern lets the caller receive best-effort data with explicit signals about which sources degraded, rather than surfacing a 5xx.

**JSON-LD dual-use**: Every field is mapped to a URI, so the payload is simultaneously machine-readable JSON and linked data. The `ben:` namespace covers Beneficiary-360-native terms not grounded in any single downstream vocabulary.

**Field grounding**: Field names were pulled directly from actual OpenG2P codebases (see `Where to read deeper`), not invented — `reg:` from registry-platform models, `pbms:` from PBMS models, `bridge:` from g2p-bridge models.

## State and lifecycle

Not applicable — schema package, no lifecycle state.

## Dependencies

**Internal (conceptual grounding, no code import):**
- Registry-Platform (`registry-platform/core`) — `G2PRegister`, `G2PProgramRegister`, `G2PTable`, `G2PPerson` model field names ground the `reg:` vocabulary.
- Farmer Registry (`farmer-registry/farmer-extension`) — `G2PRegisterFarmer`, `G2PRegisterLand`, `G2PRegisterCrop`, `G2PRegisterHousehold` ground the register/table hierarchy example.
- PBMS (`pbms/core`) — `G2PProgramDefinition`, `G2PBeneficiaryList`, `G2PBenefitCodes`, `DisbursementEnvelope` ground the `pbms:` vocabulary.
- G2P-Bridge (`g2p-bridge/core/models`) — `DisbursementBatchControl`, `EnvelopeBatchStatusForCash`, `DisbursementBatchControlGeo`, `DisbursementRecon` ground the `bridge:` vocabulary and the discriminated union of workflow types.

**External:**
- `jsonschema` (Draft 2020-12 validator) — used to validate the example at authoring time.
- `pyld` — used to verify JSON-LD expansion of the example.

## Cross-layer flows

- Beneficiary-360 aggregation fan-out (Foundational ID → fan-out to Registry-Platform, PBMS, G2P-Bridge → consolidated response) — no flow page exists yet.

## Deployment shape

Schema package only. No services, no containers, no Helm chart. The repo contains four static files (`context.jsonld`, `request.schema.json`, `response.schema.json`, `example-response.jsonld`). An implementation consuming this contract would deploy separately; this repo is the shared artifact that validators and implementers reference. Licensed MPL-2.0.

## Where to read deeper

- [`raw/repos/bene-360-api/README.md`](https://github.com/OpenG2P/bene-360-api/blob/develop/README.md) — full rationale, extensibility mechanisms, and grounding notes.
- `raw/repos/bene-360-api/response.schema.json` — canonical response structure, recursive `$defs`, discriminated union for bridge workflow types.
- `raw/repos/bene-360-api/request.schema.json` — request envelope including partial-fetch `sections` enum.
- `raw/repos/bene-360-api/context.jsonld` — full vocabulary mapping across the four `ben:` / `reg:` / `pbms:` / `bridge:` namespaces.
- `raw/repos/bene-360-api/example-response.jsonld` — validated worked example (Farmer-Registry, Disability-Registry, National Social Registry; two Programs; GOODS + CASH_DIGITAL disbursements).
