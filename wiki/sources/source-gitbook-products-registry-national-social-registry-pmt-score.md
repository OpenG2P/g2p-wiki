---
title: PMT Score — National Social Registry
type: source
slug: source-gitbook-products-registry-national-social-registry-pmt-score
sources:
  - gitbook/products/registry/national-social-registry/pmt-score.md
related:
  - entity-national-social-registry
  - entity-openg2p-deployment
tags:
  - registry
  - pmt
  - eligibility
  - targeting
  - national-social-registry
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 9aec0eb7b17bfd03f522763ac913d73ffe2ae2d4242010111fd0817a210d6361
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/national-social-registry/pmt-score
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry/pmt-score.md`, part of the National Social Registry product documentation.

## Summary

This page documents the Proxy Means Test (PMT) formula used in OpenG2P's National Social Registry to assign every registered household a welfare score between 0 (most vulnerable) and 100 (least vulnerable). The formula combines four observable variables — dwelling wall material, drinking water source, household size, and headship type — into a weighted linear score, rescaled so the worst possible household scores exactly 0 and the best scores exactly 100. Households scoring at or below 40 are flagged as eligible for program enrollment. The document is explicit that this is a **mock formula** for system illustration and testing; a production PMT must be derived from OLS regression on a nationally representative consumption survey. It includes full derivation of the intercept and scale factor, a worked example with two households, and a sample ranked table of eight illustrative households.

## Key claims

- The PMT produces a score in the range 0–100; a lower score indicates greater vulnerability.
- The current eligibility cutoff is ≤ 40, described as a policy parameter (not a mathematical one) that should be set against the intended coverage percentile of the registered population.
- The formula uses four variables: `dwelling_wall_material` (codes 1–5, ordinal), `drinking_water_source` (codes 1–5, ordinal), `household_size` (continuous integer), and `headship_type` (nominal, encoded as dummy variables).
- Headship type uses male-headed households as the reference category (contribution = 0); penalties are −4.88 (female-headed), −6.50 (elderly-headed), and −9.76 (child-headed) on the 0–100 scale.
- The intercept (39.84) is derived analytically by anchoring the raw minimum (−49) to 0 and applying a scale factor of 100 ÷ 123 ≈ 0.8130.
- This is explicitly labelled a mock formula; all weights were assigned manually. Production weights must come from OLS regression on consumption survey data; the variable set is intentionally minimal (4 variables vs. a typical 10–30 in production).
- The cutoff is operationalised by running the formula over the full registered population and choosing the percentile matching the program's coverage target.

## Terminology introduced

- **Proxy Means Test (PMT)** — a formula that estimates household vulnerability from observable, verifiable characteristics rather than self-reported income or consumption.
- **PMT score** — the 0–100 welfare score produced by the formula for each registered household.
- **Eligibility cutoff** — the score threshold (≤ 40 in the mock formula) below which a household is flagged for program enrollment consideration.
- **Dummy variable** — a binary (0/1) indicator encoding one category of a nominal variable; used here to encode headship type without imposing an ordinal ranking.
- **Reference category** — the category whose dummy equals 0 across all dummies; its contribution is absorbed into the intercept. Male-headed is the reference for headship type.
- **Scale factor** — 100 ÷ raw_range, applied to compress the raw weighted sum into the 0–100 range.
- **Intercept** — the constant term (39.84) that anchors the minimum raw score to 0 after rescaling.

## Cross-references

- National Social Registry — the registry product this PMT formula belongs to.
- OpenG2P Registry (Gen 2) — the underlying platform on which the National Social Registry is built.
- Eligibility determination / program targeting — the downstream use of PMT scores for enrollment decisions.

## Notes for synthesis

- The source is unusually detailed for a documentation page: it includes full mathematical derivation, verification checks, and explicit caveats about mock vs. production usage. Entity and concept pages covering eligibility or the National Social Registry should note that the current PMT implementation is a demo/mock and must not be represented as a validated targeting instrument.
- The "important caveats" section is load-bearing for any synthesis about registry targeting: the variable set (4 variables) and manual weights are illustrative only; production deployment requires a separate statistical estimation exercise.
- The cutoff of 40 is described as a placeholder, not a validated policy parameter — synthesis should flag this when discussing eligibility configuration.
- No contradiction with other sources observed; this page stands alone as the PMT specification for the National Social Registry demo.
