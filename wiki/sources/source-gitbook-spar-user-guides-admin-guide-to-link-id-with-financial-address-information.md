---
title: 'Admin Guide: Link ID with Financial Address Information (SPAR)'
type: source
slug: >-
  source-gitbook-spar-user-guides-admin-guide-to-link-id-with-financial-address-information
sources:
  - >-
    gitbook/spar/user-guides/admin-guide-to-link-id-with-financial-address-information.md
related: []
tags:
  - spar
  - admin
  - financial-address
  - id-linking
  - bulk-operations
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: b7b70c96a69536fbbb1e7ebd58ec632025fda2e0c725789cd709277a3425a4e9
source_urls:
  - https://docs.openg2p.org/products/spar/user-guides/admin-guide-to-link-id-with-financial-address-information
---
## Origin

GitBook page from the SPAR user guides section, at path `spar/user-guides/admin-guide-to-link-id-with-financial-address-information.md`.

## Summary

This document provides step-by-step instructions for an administrator to bulk-link National IDs with Financial Address (FA) information in SPAR. The process is script-driven: the administrator prepares a CSV file containing beneficiary FA data, clones the SPAR repository, configures and runs the `link_mapper.py` Python script, which calls the mapper link API to associate National IDs with account numbers. The procedure is a one-shot bulk operation rather than an interactive UI workflow.

## Key claims

- The bulk ID-to-FA linking operation is performed by running `link_mapper.py`, a Python script found in the `scripts/` directory of the SPAR repository (`https://github.com/OpenG2P/social-payments-account-registry`).
- The input CSV file must contain at minimum two mandatory columns: National ID and Account number. Name and Phone are optional columns.
- The script requires two configuration values to be set before running: `mapper_link_api_url` and `csv_path`.
- Prerequisites on the administrator's machine are Python with the `cryptography` and `requests` modules installed.
- The script outputs responses to a cmd prompt, and the administrator can use a JSON formatter to interpret the response.

## Terminology introduced

- **FA (Financial Address)** — the financial account identifier linked to a beneficiary's National ID within SPAR.
- **mapper_link_api_url** — the SPAR API endpoint the `link_mapper.py` script calls to perform the ID-to-FA mapping.
- **link_mapper.py** — the admin/seed script in the SPAR repository used for bulk linking National IDs to Financial Addresses.

## Cross-references

- SPAR (Social Payments Account Registry) — the system being configured.
- [`sample_data.csv`](https://github.com/OpenG2P/social-payments-account-registry/tree/develop/scripts) — a sample CSV file in the SPAR repository showing the required input format.
- SPAR repository at `https://github.com/OpenG2P/spar` (admin/seed scripts location).

## Notes for synthesis

- This is an operational/admin guide with no UI path — the linking is entirely script-driven, which is architecturally notable for a user-facing registry system.
- The guide references the `social-payments-account-registry` repo for the sample CSV but the `spar` repo for the script itself; synthesis should verify whether these are the same repository or two distinct repos.
- No authentication or authorization requirements for the script are documented — it is unclear whether the `mapper_link_api_url` requires a token or other credential.

## Links in the source

- [https://github.com/OpenG2P/spar](https://github.com/OpenG2P/spar)
