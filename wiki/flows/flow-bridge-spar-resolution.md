---
title: Bridge → SPAR Address Resolution Flow
type: flow
slug: flow-bridge-spar-resolution
sources:
  - raw/gitbook/products/g2p-bridge/tech-guides/address-resolver/account-mapper-resolution.md
  - raw/repos/spar/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/mapper_controller.py
related:
  - entity-g2p-bridge
  - entity-spar
  - concept-openg2p-modules
tags:
  - g2p-bridge
  - spar
  - disbursement
  - address-resolution
  - g2pconnect
  - flow
created: 2026-07-09
updated: 2026-07-09
confidence: high
source_urls:
  - https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/address-resolver/account-mapper-resolution
  - https://github.com/OpenG2P/spar/blob/617df81e8a6f89c51d1657ce80b8de8c93819755/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/mapper_controller.py
---
## Trigger

An upstream Programme Management / MIS system (typically [[entity-pbms]]) hands [[entity-g2p-bridge]] a **disbursement list containing Beneficiary IDs only** — no financial addresses. Under the DPI design, financial-address data is deliberately decoupled from programme systems and held once, centrally, in an ID-to-account mapper; the mapper implementation is [[entity-spar]]. So before Bridge can instruct any bank, it must translate each beneficiary ID into an actual payment destination.

## Steps

1. **Bridge receives the disbursement list** ([[entity-g2p-bridge]]). Each row carries a Beneficiary ID and an amount, but no account/wallet details.
2. **Bridge's address-resolver invokes the mapper resolve API.** In the Celery disbursement worker, the `extensions/` mapper connector (importing `openg2p-spar-models`) calls the **G2PConnect-standard mapper resolve** operation — concretely, [[entity-spar]]'s `POST /mapper/resolve` on the **`mapper-partner-api`** surface. This is the partner-facing surface, authenticated by **partner JWT signature validation** (`JWTSignatureValidator`) — not end-user OIDC. The caller's asserted beneficiary ID is taken at face value after signature verification.
3. **SPAR resolves the financial address** ([[entity-spar]]). The shared `MapperService` looks up the authoritative mapping and returns the beneficiary's financial address — the full account or mobile number **plus** the domestic clearing codes required by the nation's payment network (bank/branch code, or mobile service-provider code).
4. **Bridge forwards the resolved address downstream.** With account + clearing codes in hand, Bridge constructs the payment instruction and hands it to the **Sponsor Bank** for execution over the banking network. From here the flow leaves the Bridge↔SPAR boundary and becomes the disbursement-execution flow.

## State transitions

```
Bridge disbursement row        SPAR mapper            downstream
──────────────────────         ───────────            ──────────
{beneficiary_id, amount}                                              [Trigger: MIS → Bridge]
         │
         ▼ POST /mapper/resolve (partner JWT)
{beneficiary_id, amount}  →   lookup mapping
         │                     returns {account/wallet + clearing codes}
         ▼ (address attached)
{beneficiary_id, amount,                              payment instruction → Sponsor Bank
 financial_address}                                                  [execution flow]
```

SPAR itself holds the durable mapping state (created/updated via the `link` / `update` operations on the same `/mapper` group); `resolve` is a read and does not mutate it.

## Failure modes

- **No mapping for the beneficiary ID.** `resolve` returns no match. What Bridge does on an unresolved beneficiary — skip, park, or error the row — is **not documented in the available sources** (flagged in the address-resolver source's Notes for synthesis). An admin should confirm the unmatched-beneficiary handling.
- **Partner JWT signature invalid.** SPAR's `mapper-partner-api` rejects the call at `JWTSignatureValidator`; Bridge cannot resolve and the disbursement batch stalls until the trust configuration is fixed.
- **Incomplete financial address.** If the stored address lacks the required domestic clearing codes, the downstream Sponsor Bank instruction will fail at the banking-network boundary rather than at resolution — a data-quality failure surfacing one step later.

## Variants

- **Beneficiary self-service vs. partner resolution.** The same four mapper operations (link/resolve/unlink/update) are exposed on **two** SPAR surfaces: `bene-portal-api` (beneficiary-facing, OIDC, `sub`-claim overrides the asserted ID) and `mapper-partner-api` (partner-facing, JWT-signature, asserted ID trusted). This flow uses the **partner** surface — Bridge is a trusted system, not an end user.
- **G2PConnect interoperability.** Because Bridge calls the mapper via the G2PConnect-standard resolve interface, SPAR is swappable for any G2PConnect-compliant account mapper. SPAR is the OpenG2P reference implementation, not a hard dependency of the protocol.

## Where to read deeper

- `raw/gitbook/products/g2p-bridge/tech-guides/address-resolver/account-mapper-resolution.md` — the canonical narrative of this integration (DPI rationale, resolve call, downstream forwarding).
- [[entity-spar]] § Public surface — the `mapper-partner-api` `/mapper` operations and the partner-JWT trust model.
- [[entity-g2p-bridge]] § Dependencies / Cross-layer flows — the `openg2p-spar-models` import and the mapper-connector extension point.
- `raw/repos/spar/core/mapper-partner-api/.../mapper_controller.py` — the actual resolve endpoint implementation.
