# Beneficiary-360 — JSON-LD / JSON Schema

Schema package for the `Beneficiary-360` API runtime: given a beneficiary's
Foundational ID and a `Timeframe`, return a consolidated view spanning an
open-ended number of Registries (Registry-Platform), Programs (PBMS), and
Disbursement processing (G2P-Bridge).

## Files

| File | Purpose |
|---|---|
| [context.jsonld](context.jsonld) | The JSON-LD `@context` — maps every response field to a URI in one of four vocabularies (`ben:` Beneficiary-360-native, `reg:` Registry-Platform, `pbms:` PBMS, `bridge:` G2P-Bridge), so the payload doubles as linked data, not just JSON. |
| [request.schema.json](request.schema.json) | JSON Schema (2020-12) for the request body. |
| [response.schema.json](response.schema.json) | JSON Schema (2020-12) for the response body. Recursive `$defs` power the open-ended registry/register/table hierarchy. |
| [example-response.jsonld](example-response.jsonld) | Worked example: a beneficiary in Farmer-Registry (Farmer → Land → Crop, Farmer → Household), Disability-Registry, and National Social Registry; enrolled in two Programs; one GOODS disbursement and two CASH_DIGITAL disbursements, each with G2P-Bridge processing status. Validated against `response.schema.json` and confirmed to expand under `context.jsonld` (see below). |

Both example instances were checked with `jsonschema` (Draft 2020-12) and
`pyld` in this session — the response example validates against
`response.schema.json` with zero errors and expands cleanly under
`context.jsonld`.

## Request shape

```json
{
  "@context": "https://schemas.openg2p.org/beneficiary360/v1/context.jsonld",
  "foundationalId": "FID-9988776655",
  "timeframe": "Timeframe-Medium"
}
```

`timeframe` is the closed 3-value enum you specified
(`Timeframe-Short` / `Timeframe-Medium` / `Timeframe-Long`). Two escape
hatches were added because a real API needs them, both optional:

- `asOfDate` — anchor date the lookback is computed from (defaults to today).
- `sections` — request only `REGISTRIES` / `PROGRAMS` / `DISBURSEMENTS` /
  `BRIDGE_PROCESSING` instead of the full fan-out, for cheaper partial calls.
- `registryFilter` — restrict which registries get queried.

## Response shape — how the four requirements map

1. **"All registries this beneficiary is part of"** → `registries[]`, one
   entry per Registry (`registryCode`/`registryName` — open strings, not an
   enum, so **Worker-Registry or any future registry needs no schema
   change**).
2. **Registers/Tables inside each registry** → `registries[].registers[]`
   (`registerMnemonic`, e.g. `FARMER`), each with a recursive `tables[]`
   (`tableMnemonic`, e.g. `LAND`, then `CROP` nested under `LAND`). `tables`
   is self-referential (`TableEntry.tables: TableEntry[]`) so it represents
   the hierarchical hand-off you described (Farmer → Land → Crop) to
   arbitrary depth, not just two levels.
3. **Unknown/varied structure per register/table** → every `RegisterEntry`
   and `TableEntry` carries an open `attributes` object
   (`additionalProperties: true`, and `@type: "@json"` in the JSON-LD
   context so arbitrary nested JSON round-trips as a JSON literal without
   needing per-field vocabulary terms). This is the mechanism that makes the
   schema "generic enough to accommodate unknown registries": the schema
   pins down the *envelope* (which registry, which register/table, its
   status, its position in the hierarchy) and leaves the *payload* open.
4. **"All Programs enrolled in"** → `programs[]`, one entry per Program with
   an `enrolments[]` array — one entry per Enrolment-List (Beneficiary List)
   the beneficiary appeared on within the resolved timeframe, mirroring how
   `disbursements[]` is one entry per disbursement cycle rather than a single
   "latest" value. Entries are ordered most-recent-first by `listDate`, so
   `enrolments[0]` is the latest enrolment when only that's needed, but the
   full re-enrolment history (e.g. a beneficiary re-verified across several
   cycles) is preserved rather than discarded.
5. **"All Disbursements received"** → `programs[].disbursements[]`, one
   entry per Disbursement-List/cycle the beneficiary appeared on. Per your
   spec, array length = number of disbursement cycles the beneficiary was
   part of (6 entries = 6 disbursements). Each line carries
   `benefitCodeMnemonic` + `benefitType`, since a single Program can disburse
   multiple goods/services, each producing its own envelope.
6. **"Disbursement processing details from G2P-Bridge"** → top-level
   `bridgeProcessing[]`, keyed by `disbursementEnvelopeId` (one entry per
   Program × Benefit-Code × Disbursement-Cycle envelope). Kept flat and
   de-duplicated at the top level — rather than embedded inside every
   disbursement line — because one envelope is shared by many beneficiaries
   and `programs[].disbursements[].disbursementEnvelopeId` is enough to join
   back to it. Each entry's `workflow` is a discriminated union
   (`GoodsWorkflow` / `DigitalCashWorkflow` / `PhysicalCashWorkflow`,
   selected by `workflowType`) matching your point 16 — GOODS,
   DIGITAL-CASH, and PHYSICAL-CASH each get their own status fields
   (warehouse/agency allocation for goods; sponsor-bank dispatch and funds
   availability for digital cash; both for physical cash), grounded in the
   actual `g2p-bridge/core` models (`DisbursementBatchControl`,
   `EnvelopeBatchStatusForCash`, `DisbursementBatchControlGeo`).

## Extensibility mechanisms used (summary)

- **New Registry** → append to `registries[]`; `registryCode` is a free
  string, not an enum.
- **New Register/Table inside a Registry** → append to `registers[]` /
  `tables[]`; `registerMnemonic`/`tableMnemonic` are free strings.
- **New/varied fields inside a Register or Table** → they live in
  `attributes` (open object), never in the fixed schema.
- **Arbitrary register/table nesting depth** (Farmer → Land → Crop → …) →
  `TableEntry.tables` is recursive (`$ref` to itself).
- **New Program / any number of Programs** → append to `programs[]`.
- **New benefit type in G2P-Bridge** → `BridgeEnvelopeProcessing.workflow`
  has a fourth `oneOf` branch as an open escape hatch for an unrecognized
  `workflowType`, so the schema degrades gracefully instead of rejecting the
  payload outright.
- **Partial/degraded responses** → `meta.warnings[]` reports any source
  system that failed or timed out, so a Beneficiary-360 call across an
  unbounded number of downstream systems can still return a 200 with
  best-effort data instead of failing all-or-nothing.

## Grounding

Field names were pulled from the actual OpenG2P codebases in this workspace,
not invented from scratch:

- `reg:` fields ← `registry-platform/core/openg2p-registry-core/.../g2p_register_schema.py`
  (`G2PRegister`, `G2PProgramRegister`, `G2PTable`, `G2PPerson`).
- Register/Table hierarchy example ← `farmer-registry/farmer-extension/.../register_domain/models/`
  (`G2PRegisterFarmer`, `G2PRegisterLand`, `G2PRegisterCrop`, `G2PRegisterHousehold`).
- `pbms:` fields ← `pbms/core/openg2p-pbms-models/.../models/`
  (`G2PProgramDefinition`, `G2PBeneficiaryList`, `G2PBenefitCodes`, `DisbursementEnvelope`).
- `bridge:` fields ← `g2p-bridge/core/models/src/openg2p_g2p_bridge_models/models/`
  (`DisbursementEnvelope`, `Disbursement`, `DisbursementBatchControl`,
  `EnvelopeBatchStatusForCash`, `DisbursementBatchControlGeo`, `DisbursementRecon`).
