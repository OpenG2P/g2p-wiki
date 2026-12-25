---
title: 'OpenAgriStack Deployment: Testing'
type: source
slug: source-gitbook-open-agri-stack-deployment-testing
sources:
  - gitbook/open-agri-stack/deployment/testing.md
related: []
tags:
  - open-agri-stack
  - deployment
  - testing
  - sanity-check
  - e2e
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6da3a86c0a6fc6840cf4a8db67f27e6293090abb902fb6ad4e9817560c0554a0
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/deployment/testing
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/testing.md`, part of the OpenAgriStack deployment guide (Step 4 of install steps).

## Summary

This source documents [`scripts/test_install.py`](https://github.com/openg2p/open-agri-stack/blob/develop/scripts/test_install.py), a basic end-to-end sanity check for an OpenAgriStack installation. The script simulates one test partner querying one farmer through every registry in a use case, then verifies the response and its cryptographic signature. It is not an operational tool — real partners, consents, policies, and keys are managed by hand by administrators. The script is configuration-driven via a YAML file specifying namespaces, domains, registries, credentials, and test parameters. It supports a `--dry-run` mode and produces six ordered steps: install verification, department policy checks, partner key setup, partner onboarding, portal user creation, and the final signed query. On installs that will go live, test artifacts (partner, portal user, widened policies, local keys) must be cleaned up manually.

## Key claims

- [`scripts/test_install.py`](https://github.com/openg2p/open-agri-stack/blob/develop/scripts/test_install.py) is the canonical end-to-end sanity check; success means HTTP 200, each source `ok`, and the response signature verified.
- The script is not used to operate OpenAgriStack in production — real consents, policies, and keys are managed by administrators.
- Configuration is entirely in a YAML file; no namespaces, releases, or service names are hardcoded in the script.
- Credentials are sourced from Kubernetes Secrets (via `kubectl`) or environment variables; they are never printed.
- The script supports two consent paths: `test.consent: sign` (partner signs its own consent, the less common path) and `test.consent: lookup` (the main path, requires a pre-collected consent).
- The test queries a fixed sample farmer `FR-0007` (sample person `ETH-IND-0007`); registries must have sample data loaded.
- Six sequential steps: (1) install/wiring check, (2) department scope policy widening, (3) test partner key generation/reuse, (4) partner onboarding in Exchange Partner Management, (5) Partner Consent Portal user creation, (6) signed query and response verification.
- With `test.auto_approve: false`, the script raises requests and waits for an administrator to approve them in Partner Management, mirroring the production flow.
- Exit codes: `0` ok, `1` error, `2` step incomplete (timeout or conflict), `3` query failed or source not ok.
- On live installs, cleanup is required: disable the test partner, remove the portal user and its Secret, revert widened scope policies, and delete local key files and query outputs.

## Terminology introduced

- **test partner** — a synthetic partner (`PARTNER_BANK_A` by default) created by the script solely for the sanity check; must be disabled before go-live.
- **partner-signed consent** — a consent the partner signs itself (EC P-256 key), not collected via the Partner Consent Portal; the less common path.
- **`test.consent: sign` / `test.consent: lookup`** — configuration switch selecting which consent path the test exercises.
- **`--dry-run`** — script flag that checks the install and lists what would be set up without writing anything.
- **`test.state_dir`** — local directory (default `~/.agri-stack-test/<Exchange domain>`) where the test partner's signing key is persisted across runs.
- **Exit code 2** — a step was not completed (approval timed out or conflict requires a decision); distinct from a query failure (exit code 3).

## Cross-references

- OpenAgriStack (open-agri-stack repository and overall platform)
- Exchange and Composite components (Composite partner API, Composite console)
- Partner Management (Commons Services staff and partner APIs)
- Partner Consent Portal (Keycloak realm `partner`, portal user)
- Exchange Consent Manager (CM console, Access Log)
- Sample Data page (`deployment/sample-data.md`)
- Administration guides: Collecting a Consent, Managing Partners, Releasing Registry Data to the Composite, Keys

## Notes for synthesis

- The script's six-step sequence is a good proxy for the wiring dependencies between OpenAgriStack components (Exchange, Composite, department Partner Managements, CM); entity pages for these components could reference this test flow.
- The common-failures table is a valuable operational artefact mapping symptoms to root causes across components; worth surfacing in an entity or playbook page for the Exchange/Composite deployment.
- The consent path distinction (partner-signed vs. lookup) aligns with architecture documentation at `gitbook/open-agri-stack/architecture/consent.md` — synthesis should check for consistency between this source and that one.
- The Partner Consent Portal is opt-in at install time (enabled by a flag during Commons Services install); the script's Step 5 is conditional on `exchange.partner_portal.enabled`.

## Links in the source

- [open-agri-stack](https://github.com/openg2p/open-agri-stack)
- [scripts/test_install.yaml](https://github.com/openg2p/open-agri-stack/blob/develop/scripts/test_install.yaml)
