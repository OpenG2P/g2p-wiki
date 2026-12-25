---
title: 'OpenAgriStack 1.0.0: Test Report'
type: source
slug: source-gitbook-open-agri-stack-versions-1-0-0-test-report
sources:
  - gitbook/open-agri-stack/versions/1.0.0-test-report.md
related: []
tags:
  - open-agri-stack
  - testing
  - e2e
  - kubernetes
  - composite
  - registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: d3966e26dc5bb76897401cbf7b27051bedf8600b94f6d36f6ad531160bedd2ed
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/versions/1.0.0/1.0.0-test-report
---
## Origin

GitBook page at `gitbook/open-agri-stack/versions/1.0.0-test-report.md`, documenting tests run against the component versions shipped in OpenAgriStack 1.0.0.

## Summary

The document records the test environment and results for OpenAgriStack 1.0.0. Tests were run on a single Kubernetes cluster with three namespaces representing separate organisations: `trial` (Agriculture), `dept1` (Crops and Livestock), and `agrix` (The Exchange). The primary end-to-end test script ([`scripts/test_install.py`](https://github.com/OpenG2P/open-agri-stack/blob/1.0.1/scripts/test_install.py)) submits a partner query for a single farmer across all registries in a use case and validates the HTTP response status and JWS signature. The test executed on 15 December 2026 against Composite 1.0.1 and returned HTTP 200 in 1832 ms with a valid response signature and all four data sources reporting `ok`. A QA team test report section is present but marked as pending ("To be added").

## Key claims

- The release was validated on a three-namespace Kubernetes cluster: `trial` running Farmer Registry 1.4.2 and Agents Registry 1.0.2; `dept1` running Crop Sown Registry 1.0.2 and Livestock Registry 1.0.2; `agrix` running Composite 1.0.1.
- Each namespace also runs its own instance of Commons at the versions specified in the release notes.
- The end-to-end test script is [`scripts/test_install.py`](https://github.com/OpenG2P/open-agri-stack/blob/1.0.1/scripts/test_install.py); its configuration is [`scripts/test_install.yaml`](https://github.com/OpenG2P/open-agri-stack/blob/1.0.1/scripts/test_install.yaml), which specifies test partner `bank-a`, use case `loan-profile@1`, and sample farmer `FR-0007` with a partner-signed consent.
- The end-to-end test passed: HTTP 200 in 1832 ms, valid response signature (`kid agri-composite-tjgivurq`), and all four sources (`farmer`, `season_summaries`, `crop_seasons`, `livestock`) returned `ok`.
- The Composite's internal API is intentionally not reachable on the public host (confirmed by a 404 check in the test output).
- Each department's Partner Management serves the Composite's public key (`PARTNER_AGRI_COMPOSITE`) so that individual registries can verify signed responses.
- Partner `bank-a` authenticates with key kid `bank-a-test-20261102-0d8d`; a use-case policy for `loan-profile@1` and a Consent Portal user `bank-a-operator` must both be pre-provisioned.
- A QA team test report section exists but is empty; no QA results were available at the time of writing.

## Terminology introduced

- **OpenAgriStack** — the multi-organisation agricultural data exchange stack built on OpenG2P components.
- **Composite** — the exchange-layer service (here version 1.0.1) that aggregates data across multiple department registries under a single partner-facing API.
- **use case (`loan-profile@1`)** — a named, versioned bundle specifying purpose, registries, and allowed data scope; declared in the Composite and enforced via consent and Partner Management policies.
- **scope policy** — a per-partner access-control policy held in each department's Partner Management, granting the Composite access to specific registry fields.
- **kid (Key ID)** — JWK key identifier used in JWS signature verification between partners, the Composite, and departments.
- **[`test_install.py`](https://github.com/OpenG2P/open-agri-stack/blob/1.0.1/scripts/test_install.py) / [`test_install.yaml`](https://github.com/OpenG2P/open-agri-stack/blob/1.0.1/scripts/test_install.yaml)** — the canonical smoke-test script and its configuration for verifying a fresh OpenAgriStack deployment end-to-end.

## Cross-references

- OpenAgriStack 1.0.0 release notes (`1.0.0.md`)
- OpenAgriStack example topology and deployment guide (`deployment/README.md`)
- OpenAgriStack testing documentation (`deployment/testing.md`)
- Farmer Registry (version 1.4.2)
- Agents Registry (version 1.0.2)
- Crop Sown Registry (version 1.0.2)
- Livestock Registry (version 1.0.2)
- Composite (version 1.0.1)
- Commons (per-namespace instances)
- Partner Management module
- Consent Portal

## Notes for synthesis

- The QA test report section is explicitly empty ("To be added") — any entity or concept page referencing QA coverage for this release should flag this gap.
- The test script is pinned to the `1.0.1` branch of the `open-agri-stack` repo in the GitHub links, even though the document describes 1.0.0 tests; this minor version discrepancy is worth noting if a version-history entity page is produced.
- Response payload contents are intentionally withheld from the test output (farmer data not shown); the wiki should not claim to know the response schema from this source alone.
