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
  - financial-address
  - admin
  - bulk-operations
  - identity-linking
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: f6e4d092e01e6bdf9094cbf5d388a84138353f872c05a0d81efbc83529dbed3e
source_urls:
  - >-
    https://docs.openg2p.org/latest/spar/user-guides/admin-guide-to-link-id-with-financial-address-information
---
## Origin

GitBook page at `gitbook/spar/user-guides/admin-guide-to-link-id-with-financial-address-information.md`, part of the SPAR user guides section.

## Summary

This document provides step-by-step instructions for an administrator to bulk-link National IDs with Financial Address (FA) information in SPAR. The process uses a Python script (`link_mapper.py`) sourced from the SPAR GitLab repository, which reads a CSV file containing beneficiary FA data and calls the SPAR mapper link API to create the ID-to-FA associations. The CSV must include National ID and account number as mandatory columns, with name and phone as optional fields.

## Key claims

- The bulk ID-to-FA linking operation is performed by an administrator running a Python script, not through a UI workflow.
- The script `link_mapper.py` is located in the `admin/seed scripts` directory of the SPAR repository at `https://gitlab.com/openg2p/spar/spar`.
- The script requires two configuration values to be verified/updated before running: `mapper_link_api_url` and `csv_path`.
- The CSV input file must have at minimum two columns: National ID and Account number; Name and Phone are optional.
- The Python dependencies required are `cryptography` and `requests`.
- A sample CSV template (`sample_data.csv`) is available in the `scripts/` directory of the SPAR repository.
- The script outputs a response to the command prompt; administrators can use a JSON formatter to parse the response.

## Terminology introduced

- **FA (Financial Address)** — the financial account identifier (e.g., bank account number) linked to a beneficiary's National ID within SPAR.
- **mapper_link_api_url** — the SPAR API endpoint called by `link_mapper.py` to register ID-to-FA mappings.
- **link_mapper.py** — the admin seed script that performs bulk ID-to-FA linking by reading a CSV and calling the SPAR mapper API.

## Cross-references

- SPAR (Social Payments Account Registry) — the system that stores and manages ID-to-financial-address mappings.
- National ID — the identity credential used as the primary key for linking to financial addresses.

## Notes for synthesis

- The guide references the SPAR GitLab repository (`https://gitlab.com/openg2p/spar/spar`), not a GitHub repo — synthesis should note the GitLab hosting for SPAR source.
- The procedure is entirely CLI/script-based with no mention of a UI equivalent for bulk linking; this may be a gap worth noting if SPAR entity documentation implies UI-driven FA management.
- The source does not describe what happens on partial failure (e.g., some rows succeed, others fail) — the error/retry behaviour of `link_mapper.py` is undocumented here.
