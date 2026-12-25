---
title: 'Source: PBMS Reporting & Dashboards'
type: source
slug: source-gitbook-pbms-features-reporting-and-dashboards
sources:
  - gitbook/pbms/features/reporting-and-dashboards.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - pbms
  - reporting
  - dashboards
  - apache-superset
  - business-intelligence
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 8eebaeed922f95b9cb832f59382670ff03e8beb825e2b70e37e5ab3a62f82b23
source_urls:
  - https://docs.openg2p.org/products/pbms/features/reporting-and-dashboards
---
## Origin

GitBook page at `gitbook/pbms/features/reporting-and-dashboards.md`, part of the PBMS features documentation.

## Summary

PBMS integrates Apache Superset as its default reporting and dashboard tool. Pre-built reports cover transactions, program statistics, and reconciliation status, giving program managers immediate operational visibility. Implementation teams can build custom dashboards beyond the pre-built set. The architecture is flexible enough to substitute other BI tools in place of Superset.

## Key claims

- PBMS provides reporting and dashboard capabilities via Apache Superset.
- Pre-built reports exist for transactions, program statistics, and reconciliation status.
- Custom dashboards and reports can be built by implementation teams to meet specific requirements.
- Apache Superset is the default tool but the design allows other BI tools to be used instead.

## Terminology introduced

- **Apache Superset** — the default BI and dashboard tool integrated with PBMS for reporting.

## Cross-references

- PBMS (Payments and Benefits Management System)
- Apache Superset

## Notes for synthesis

The source is brief and high-level; no detail is given on how Superset is integrated (embedded iframe, separate deployment, SSO), what data sources it connects to, or how pre-built reports are packaged. The claim that "other BI tools can also be used" is stated without elaboration on what integration points exist.
