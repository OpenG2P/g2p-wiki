---
title: SPAR Functional Testing
type: source
slug: source-gitbook-spar-development-testing-functional-testing
sources:
  - gitbook/spar/development/testing/functional-testing.md
related:
  - entity-spar
tags:
  - spar
  - testing
  - functional-testing
  - postman
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 37d402fe623faddb0094c5857d732315704b77198a773a0b37c1140de3d11e31
source_urls:
  - https://docs.openg2p.org/products/spar/development/testing/functional-testing
---
## Origin

GitBook page at `gitbook/spar/development/testing/functional-testing.md`, part of the SPAR development/testing section.

## Summary

This page describes where to find artefacts for SPAR functional testing. Test plans are maintained as a Google Spreadsheet in Google Drive, and the actual test execution scripts are Postman JSON files stored in the GitHub repository `openg2p-spar-mapper-test`. Testers import the Postman JSON files into Postman and execute the cases listed in the test plans.

## Key claims

- Functional test plans for SPAR are stored in Google Drive as a Google Spreadsheet detailing individual test cases.
- Test execution scripts are Postman scripts (JSON files) housed in the GitHub repository `openg2p-spar-mapper-test` under the OpenG2P organisation.
- The workflow is: import Postman JSON files into Postman, then execute the cases listed in the Google Spreadsheet test plan.

## Terminology introduced

- **Test Plans** — Google Spreadsheet documents that enumerate SPAR functional test cases.
- **openg2p-spar-mapper-test** — the GitHub repository holding Postman-based test execution scripts for SPAR.

## Cross-references

- SPAR Mapper service (the system under test implied by the test repo name `openg2p-spar-mapper-test`)
- Google Drive test plan folder
- Postman (external tool used for test execution)

## Notes for synthesis

The page is minimal — it only points to external artefacts (Google Drive folder, GitHub repo) without describing what scenarios are tested, what coverage exists, or how tests are run in CI. Any synthesis of SPAR testing depth would need to read the linked Google Spreadsheet and the Postman collections directly. No contradiction with other sources, but the page provides no substantive testing detail on its own.

## Links in the source

- [openg2p-spar-mapper-test](https://github.com/OpenG2P/openg2p-spar-mapper-test.git)
