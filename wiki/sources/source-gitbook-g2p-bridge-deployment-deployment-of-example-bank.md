---
title: 'G2P Bridge: Deployment of Example Bank'
type: source
slug: source-gitbook-g2p-bridge-deployment-deployment-of-example-bank
sources:
  - gitbook/g2p-bridge/deployment/deployment-of-example-bank.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
  - entity-postgres-init
tags:
  - g2p-bridge
  - deployment
  - example-bank
  - digital-cash
  - simulator
  - helm
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 41c86919698934897425cf9624ece3fda1c9f2a2991e6fb736cbe5b842504a70
source_urls:
  - >-
    https://docs.openg2p.org/latest/g2p-bridge/deployment/deployment-of-example-bank
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/deployment-of-example-bank.md` — part of the G2P Bridge deployment guide, describing the bundled Example Bank simulator and treasury account seeding.

## Summary

The Example Bank is a reference simulator of a Sponsor Bank bundled directly into the `openg2p-bridge` Helm chart; it exists solely for demonstrations and testing of the digital cash transfer flow without requiring a real bank. It is enabled or disabled via a single Helm toggle (`exampleBank.enabled`, default `true`) and must be disabled for production. In pure digital cash mode (`g2pBridgeInKindEnabled: false`), the Bridge requires neither PBMS nor the Registry — sponsor bank configuration comes entirely from Helm values. The treasury account is defined once in `sponsorBankConfigurations` and serves as the single source of truth for both the Bridge and the Example Bank, with the Example Bank seeding the account idempotently from those values on its first database migration at startup. The Example Bank runs with its own database (`example_bank_db`) inside the shared `commons-postgresql` instance.

## Key claims

- The Example Bank is bundled into the `openg2p-bridge` Helm chart — there is no separate chart or repository.
- `exampleBank.enabled: true` is the default; it must be set to `false` for production deployments.
- In digital cash mode (`global.g2pBridgeInKindEnabled: false`), the Bridge does not schedule geo/warehouse/agency allocation Celery workers and does not require PBMS or Registry.
- In-kind benefits (goods/services) require PBMS and Registry; enabled via `global.g2pBridgeInKindEnabled: true`.
- `sponsorBankConfigurations` in Helm values is the single source of truth for both the Bridge's sponsor configuration and the Example Bank's seeded account.
- The `sponsorBankConfigurations` map is keyed by `"<benefit_program_id>:<benefit_code_id>"`; a `default` key applies to all programs.
- The Example Bank has no account-creation API or UI; treasury accounts are seeded exclusively via database migration on startup.
- Seeding is idempotent — the account is created only if it does not already exist; existing balances are untouched.
- The Example Bank uses its own database (`example_bank_db`, user `bankuser`) inside the shared `commons-postgresql` Postgres instance.
- A `check_funds` POST call to the Example Bank API can be used to verify successful account seeding after install.

## Terminology introduced

- **Example Bank** — the bundled reference simulator of a Sponsor Bank; for demos and testing only, not for production.
- **Sponsor Bank** — the financial institution the Bridge connects to for fund checking, blocking, payment initiation, and reconciliation.
- **Treasury account** — the program-level sponsor/treasury account holding disbursement funds, seeded into the Example Bank from Helm values.
- **`seedTreasuryAccount`** — Helm flag that causes the Example Bank to self-seed the treasury account at migration time.
- **`sponsorBankConfigurations`** — Helm values map defining sponsor bank and program account details, keyed by `<benefit_program_id>:<benefit_code_id>` or `default`.
- **`g2pBridgeInKindEnabled`** — Helm flag distinguishing digital cash mode (false, default) from in-kind benefit mode (true).
- **digital cash transfer** — the Bridge disbursement mode that moves monetary value without goods or services; does not require PBMS or Registry.

## Cross-references

- G2P Bridge (`openg2p-bridge` Helm chart)
- PBMS (Programme and Beneficiary Management System) — required only for in-kind mode
- Social Registry — required only for in-kind mode
- `commons-postgresql` — shared Postgres instance hosting both Bridge and Example Bank databases
- `postgres-init` Helm chart — used to create the Example Bank database alongside the Bridge database
- Teardown / uninstall script (referenced as removing both databases)
- Helm charts documentation (referenced as `helm-charts.md`)

## Notes for synthesis

- The Example Bank is explicitly scoped as a simulator; any entity page for the Bridge should note that this component must be disabled before production use.
- The digital cash vs. in-kind split is a significant architectural decision — it determines whether PBMS and Registry are runtime dependencies of the Bridge. This distinction should be captured in the Bridge entity page.
- The idempotent self-seeding pattern (migration-time account creation from Helm values, no API/UI for account management) is a non-obvious design choice worth capturing for operators who expect a separate setup step.
- `sponsorBankConfigurations.default` as a catch-all key is implicit behavior not enforced by schema — worth flagging for synthesis of the Bridge configuration model.
