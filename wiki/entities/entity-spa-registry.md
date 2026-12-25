---
title: SPA Registry
type: entity
slug: entity-spa-registry
commit_sha: 35fbdc724b1c5ce926f7ed14e2f9eb5261714607
sources:
  - raw/repos/spa-registry/README.md
  - raw/repos/spa-registry/helm/openg2p-spa-registry/Chart.yaml
  - raw/repos/spa-registry/helm/openg2p-spa-registry/values.yaml
  - raw/repos/spa-registry/helm/openg2p-spa-registry/app-readme.md
  - >-
    raw/repos/spa-registry/spa-extension/src/openg2p_registry_spa_extension/handlers/__init__.py
  - >-
    raw/repos/spa-registry/spa-extension/src/openg2p_registry_spa_extension/handlers/base.py
  - >-
    raw/repos/spa-registry/spa-extension/src/openg2p_registry_spa_extension/handlers/factory.py
  - >-
    raw/repos/spa-registry/spa-extension/src/openg2p_registry_spa_extension/handlers/bic.py
  - >-
    raw/repos/spa-registry/spa-extension/src/openg2p_registry_spa_extension/handlers/iban.py
  - >-
    raw/repos/spa-registry/spa-extension/src/openg2p_registry_spa_extension/handlers/ifsc_bank_account.py
  - >-
    raw/repos/spa-registry/spa-extension/src/openg2p_registry_spa_extension/handlers/msisdn.py
  - >-
    raw/repos/spa-registry/spa-extension/src/openg2p_registry_spa_extension/handlers/upi_vpa.py
related:
  - entity-g2p-bridge
  - entity-pbms
  - entity-partner-management
  - entity-consent-manager
  - entity-awe
tags:
  - financial-address
  - registry
  - spar
  - extension
  - python
  - celery
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/README.md
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/helm/openg2p-spa-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/helm/openg2p-spa-registry/values.yaml
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/helm/openg2p-spa-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/spa-extension/src/openg2p_registry_spa_extension/handlers/__init__.py
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/spa-extension/src/openg2p_registry_spa_extension/handlers/base.py
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/spa-extension/src/openg2p_registry_spa_extension/handlers/factory.py
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/spa-extension/src/openg2p_registry_spa_extension/handlers/bic.py
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/spa-extension/src/openg2p_registry_spa_extension/handlers/iban.py
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/spa-extension/src/openg2p_registry_spa_extension/handlers/ifsc_bank_account.py
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/spa-extension/src/openg2p_registry_spa_extension/handlers/msisdn.py
  - >-
    https://github.com/OpenG2P/spa-registry/blob/35fbdc724b1c5ce926f7ed14e2f9eb5261714607/spa-extension/src/openg2p_registry_spa_extension/handlers/upi_vpa.py
input_hash: 92f5a31c72737c071dff0e453f13f9d2df3c7e86b61fa132deb625154013b9e9
---
## Purpose

SPA Registry (Social Protection Account Registry) is an OpenG2P registry that stores and manages financial address information for beneficiaries — the "last mile" link between a beneficiary record and a payable instrument. It is not a standalone service: it is built as an extension module (`openg2p_registry_spa_extension`) layered onto the shared `openg2p-registry` platform, adding financial-address-specific data models, type handlers, background validation workers, and a configmap-driven connector framework for account lookup and penny-drop verification. The registry acts as the authoritative source of financial addresses that the G2P Bridge resolves when routing disbursements.

## Public surface

The SPA Registry inherits the full HTTP surface of the `openg2p-registry` platform (staff portal API + partner API), extending it with financial-address endpoints. No separate OpenAPI spec is present in the structural files for the extension layer. The extension is loaded via:

```
REGISTRY_EXTENSION_MODULE=openg2p_registry_spa_extension.app:Initializer
```

Notable non-obvious aspects of the surface:
- The partner API exposes the DCI-compatible search and sync endpoints inherited from the platform; the SPA extension adds financial-address fields to those responses.
- Account validation and lookup are **not synchronous HTTP flows** — they are background Celery tasks; callers writing a financial address receive an acknowledgment and poll or receive webhooks for validation status.
- The sanity suite (`registry.sanity.runE2e=true`) drives the full DCI search + change-request → AWE approval path end-to-end after install, verifying the whole extension chain.

## Data model

The extension seeds its type catalogue via two SQL files after the base tables are created: `meta_data/g2p_register_definitions.sql` (register schemas and form definitions) and `meta_data/financial_address_seed.sql` (address type rows). The core data entity is a **financial address record** belonging to a beneficiary, carrying:

- An **identifier** (the actual account number, VPA, IBAN, MSISDN, etc.) — stored hashed and optionally encrypted at rest.
- A **type** reference — resolves to a handler (see `HandlerFactory`) that owns normalization, validation, masking, and provider derivation logic for that address format.
- A **details** blob — structured secondary payload required by some types (e.g., IFSC code alongside a bank account number; BIC alongside an international account).
- A **provider_code** — derived from the identifier (for UPI VPA, the handle after `@`) or matched against the details blob; used by Bridge for routing.
- **Validation lifecycle columns** — lookup attempt count, last lookup timestamp, stale marker, penny-drop state.

Point at `meta_data/financial_address_seed.sql` and the base platform migrations in `openg2p-registry` for the full schema.

## Rationale

The extension model — a thin Python package loaded by the platform via an env var — means the SPA Registry can evolve its financial-address logic (new types, new validation rules, new connector adapters) without forking the platform service templates, Keycloak wiring, or db-seed machinery. The Helm chart has **no templates** at all; it is purely a values overlay over the pinned `openg2p-registry` subchart, keeping the deployment surface to a minimum and ensuring the platform's service topology is inherited, not duplicated.

The `HandlerFactory` pattern for address types — with a protocol (`normalize / validate / mask / derive_provider / validate_details`) implemented per type — isolates country-specific and instrument-specific rules (India MSISDN auto-prefixing, IBAN mod-97 checksum, IFSC prefix matching) behind a single dispatch point. This makes adding new financial address rails low-risk: implement the protocol, register in the enum, seed the type row.

The Celery beat pod carries an explicit documented workaround: the platform chart's beat scheduler publishes producer tasks to the default `celery` queue, but the celery-worker pod only consumes `registry_worker_queue`. Without the override (`CELERY_OPTS: "worker --beat -Q celery ..."`), the beat pod schedules tasks that pile up unconsumed — causing silent failures of all periodic jobs (account lookup, penny drop, deduplication, completion scores). This is flagged as a temporary fix pending an upstream platform fix.

## State and lifecycle

Financial address records carry an implicit validation lifecycle driven by the Celery workers:

```
SUBMITTED → LOOKUP_QUEUED → LOOKUP_IN_PROGRESS → LOOKUP_VALID | LOOKUP_FAILED
                                                                       ↓
                                                              STALE_RETRY (after backoff)
                                                              → max attempts → LOOKUP_EXHAUSTED

LOOKUP_VALID → PENNY_DROP_QUEUED → PENNY_DROP_DISPATCHED → PENNY_DROP_CONFIRMED | PENNY_DROP_FAILED
                                                                       ↓
                                                       STALE_RETRY (penny drop stale path)

LOOKUP_VALID → REVALIDATION (after ACCOUNT_VALIDATION_REVALIDATION_DAYS=365)
```

Key timing parameters (all configurable via env vars): lookup beat every 30s, validation beat every 60s, stale retry every 300s, penny drop poll every 5 min, revalidation cycle every 365 days. Batch sizes (lookup: 200, validation chunk: 100) control throughput per tick.

## Dependencies

**Internal (OpenG2P stack):**
- `openg2p-registry` platform — subchart at version 1.2.2-rc.625; provides all service templates, IAM/Keycloak wiring, db-seed machinery, DCI endpoints.
- G2P Bridge — called by the Celery worker for penny-drop dispatch (`REGISTRY_EXTENSIONS_G2P_BRIDGE_PARTNER_URL`); SPAR sends account validation transactions under program mnemonic `ACCOUNT-VALIDATION`.
- Partner Management — integrated via platform-inherited global wiring.
- Consent Management — integrated via platform-inherited global wiring.
- AWE (Approval Workflow Engine) — sanity suite exercises the change-request → AWE approval path.
- Audit Manager — integrated via platform-inherited global wiring.

**External:**
- PostgreSQL — primary data store (platform-managed).
- Keycloak — IAM/OIDC for staff portal (`staff-portal` client, secret from K8s secret).
- Payment provider APIs (optional, for penny drop): PayU, JusPay, Razorpay, Paytm — credentials injected as K8s secrets; each is marked `optional: true`, so the registry starts without them if penny drop is not configured.
- Account lookup connectors — arbitrary external account resolution services, configured as a JSON blob in a ConfigMap (`connectors.json`), keyed by an API key secret.

## Cross-layer flows

- [[flow-bridge-spar-resolution]] — Bridge → SPAR Address Resolution Flow: G2P Bridge calls SPAR to resolve a beneficiary's financial address before dispatching a disbursement.
- Penny drop validation via G2P Bridge — Celery worker dispatches a nominal transaction through Bridge to confirm an account is live — no flow page exists yet.

## Deployment shape

Five container images, all built FROM the matching `openg2p-registry` base image at the same pinned version:

| Component | Role |
|---|---|
| `staff-api` | Staff portal API with SPA extension loaded |
| `partner-api` | Partner-facing API (DCI search, sync) |
| `staff-ui` | Staff portal front-end with SPA overrides |
| `celery` (worker) | Background task executor (`registry_worker_queue`) |
| `celery` (beat) | Scheduler + default-queue consumer (temporary workaround, see Rationale) |
| `db-seed` | One-shot Job; runs register seeding, SQL seeds, optional demo data |

The Helm chart owns one template: an `account-lookup-configmap.yaml` that renders the `accountLookupConnectors` values key into a ConfigMap consumed by the Celery worker. All other templates come from the `openg2p-registry` subchart.

Seed data is off by default (`loadGeoData`, `loadSampleData`, `loadImages`, `loadTemplates` all false); demo environments opt in individually.

Point at [`helm/openg2p-spa-registry/Chart.yaml`](https://github.com/OpenG2P/spa-registry/blob/develop/helm/openg2p-spa-registry/Chart.yaml) for subchart version pinning and [`helm/openg2p-spa-registry/values.yaml`](https://github.com/OpenG2P/spa-registry/blob/develop/helm/openg2p-spa-registry/values.yaml) for the full config surface.

## Where to read deeper

- [`raw/repos/spa-registry/helm/openg2p-spa-registry/values.yaml`](https://github.com/OpenG2P/spa-registry/blob/develop/helm/openg2p-spa-registry/values.yaml) — complete env-var config surface for all five components; the definitive reference for tuning lookup/validation/penny-drop behaviour.
- [`raw/repos/spa-registry/helm/openg2p-spa-registry/Chart.yaml`](https://github.com/OpenG2P/spa-registry/blob/develop/helm/openg2p-spa-registry/Chart.yaml) — subchart version pin and dependency alias (`registry`).
- [`raw/repos/spa-registry/spa-extension/src/openg2p_registry_spa_extension/handlers/factory.py`](https://github.com/OpenG2P/spa-registry/blob/develop/spa-extension/src/openg2p_registry_spa_extension/handlers/factory.py) — the full set of registered financial address types and their handler dispatch.
- [`raw/repos/spa-registry/spa-extension/src/openg2p_registry_spa_extension/handlers/base.py`](https://github.com/OpenG2P/spa-registry/blob/develop/spa-extension/src/openg2p_registry_spa_extension/handlers/base.py) — the `AddressTypeHandler` protocol; defines the contract every type must implement.
- `meta_data/g2p_register_definitions.sql` and `meta_data/financial_address_seed.sql` (not included in structural extract) — seed the type catalogue and register definitions.
