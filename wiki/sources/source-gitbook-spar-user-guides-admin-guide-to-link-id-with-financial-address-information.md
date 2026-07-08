---
title: 'Admin Guide: Link ID with Financial Address Information (SPAR)'
type: source
slug: >-
  source-gitbook-spar-user-guides-admin-guide-to-link-id-with-financial-address-information
sources:
  - >-
    gitbook/spar/user-guides/admin-guide-to-link-id-with-financial-address-information.md
related:
  - entity-spar
tags:
  - spar
  - admin
  - financial-address
  - id-linking
  - bulk-operations
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 9e737326efe65ee471b3017afef7c5e74db2f047a34ef38983c20ebde52dde36
source_urls:
  - >-
    https://docs.openg2p.org/latest/spar/user-guides/admin-guide-to-link-id-with-financial-address-information
---
## Origin

GitBook page at `gitbook/spar/user-guides/admin-guide-to-link-id-with-financial-address-information.md`, part of the SPAR user guides section.

## Summary

This document provides step-by-step instructions for an administrator to bulk-link National IDs with Financial Address (FA) information in SPAR. The process relies on a Python script (`link_mapper.py`) located in the SPAR repository's admin/seed scripts directory. The administrator prepares a CSV file containing beneficiary FA data (mandatory: National ID and Account number; optional: Name, Phone), configures the script with the correct mapper link API URL and CSV path, then executes it. The script calls the SPAR mapper link API for each record and outputs responses in the command prompt, which can be formatted with a JSON formatter for readability.

## Key claims

- The bulk ID-to-FA linking operation is performed by an administrator using a Python script, not through a UI workflow.
- The script is `link_mapper.py`, located in the `scripts/` directory of the `openg2p-spar` repository (develop branch).
- The CSV file format requires two mandatory columns: National ID and Account number; Name and Phone are optional.
- Before running, the administrator must configure `mapper_link_api_url` and `csv_path` variables inside the script.
- Prerequisites are Python with the `cryptography` and `requests` modules installed on the administrator's machine.
- The script outputs a command-prompt response confirming that National IDs have been linked to beneficiary FAs.
- A JSON formatter is recommended to parse and interpret the raw response output.

## Terminology introduced

- **FA (Financial Address)** — the financial account identifier associated with a beneficiary, linked to their National ID in SPAR.
- **mapper link API** — the SPAR API endpoint used by `link_mapper.py` to perform the ID-to-FA mapping operation.
- **link_mapper.py** — the admin/seed Python script used for bulk linking of National IDs to Financial Addresses.

## Cross-references

- Social Payments Account Registry (SPAR) — the system this admin guide belongs to.
- `openg2p-spar` GitHub repository — source of the `link_mapper.py` script and sample CSV.
- National ID — the beneficiary identifier used as the primary key for linking.

## Notes for synthesis

- The procedure is entirely script-based with no mention of a web UI for bulk FA linking; synthesis passes covering SPAR admin capabilities should note this operational pattern.
- The `mapper_link_api_url` must be set manually in the script, implying there is no automatic environment discovery — worth flagging if SPAR entity pages describe the mapper API surface.
- Sample data reference points to the `develop` branch of `social-payments-account-registry`; it is unclear whether `openg2p-spar` and `social-payments-account-registry` are the same repository or separate — the guide names both, which may indicate a repo rename or split.
