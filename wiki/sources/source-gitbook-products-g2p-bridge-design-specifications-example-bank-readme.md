---
title: Example Bank (G2P Bridge Bank Simulator)
type: source
slug: source-gitbook-products-g2p-bridge-design-specifications-example-bank-readme
sources:
  - gitbook/products/g2p-bridge/design-specifications/example-bank/README.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
tags:
  - g2p-bridge
  - bank-simulator
  - example-bank
  - testing
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 0468c08d6ff9eeaf1756c8aff976739396bdb0aa3d8e7a9221bb789b8a6ba930
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/example-bank
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/design-specifications/example-bank/README.md`, part of the G2P Bridge design specifications section.

## Summary

The Example Bank is a bank simulator bundled within the consolidated `g2p-bridge` monorepo under the `example-bank/` subdirectory and packaged in the `openg2p-bridge` Helm chart — it is not a standalone repository. It implements the APIs that a Sponsor Bank would expose in a real deployment. The simulator is explicitly not intended for production use; in production, those APIs must be provided by the actual Sponsor Bank that services the benefit program's funding account. The project is structured as three sub-projects: models, API, and a Celery worker.

## Key claims

- Example Bank is bundled inside the `g2p-bridge` monorepo (under `example-bank/`) and is no longer a separate repository.
- It is packaged as part of the `openg2p-bridge` Helm chart.
- Its purpose is to simulate the APIs a Sponsor Bank would expose to the G2P Bridge.
- It must not be deployed in production; the Sponsor Bank provides equivalent functionality in real deployments.
- The project contains three sub-projects: `openg2p-g2p-bridge-example-bank-models`, `openg2p-g2p-bridge-example-bank-api`, and `openg2p-g2p-bridge-example-bank-celery`.

## Terminology introduced

- **Example Bank** — the bank simulator component within G2P Bridge, used for development and testing in place of a real Sponsor Bank.
- **Sponsor Bank** — the real financial institution that holds the benefit program's funding account and must expose bank APIs in production.

## Cross-references

- G2P Bridge (`g2p-bridge` monorepo / `openg2p-bridge` Helm chart)
- Sponsor Bank (external financial institution, not an OpenG2P module)

## Notes for synthesis

The source is sparse — it establishes the simulator's existence, packaging location, production restriction, and three-project structure, but provides no detail on which specific APIs are simulated or what the Celery worker does. Entity synthesis for G2P Bridge should note the three sub-projects and the non-production constraint.
