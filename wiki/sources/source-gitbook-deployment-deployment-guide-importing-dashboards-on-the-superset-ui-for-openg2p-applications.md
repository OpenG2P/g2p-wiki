---
title: Importing Dashboards on the Superset UI for OpenG2P Applications
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-importing-dashboards-on-the-superset-ui-for-openg2p-applications
sources:
  - >-
    gitbook/deployment/deployment-guide/importing-dashboards-on-the-superset-ui-for-openg2p-applications.md
related: []
tags:
  - superset
  - dashboards
  - deployment
  - reporting
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: efa39b850da9efc1218e9243be657fbf821da35fc0fc9531bbf47ef05369aeb1
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/importing-dashboards-on-the-superset-ui-for-openg2p-applications
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/importing-dashboards-on-the-superset-ui-for-openg2p-applications.md`, part of the OpenG2P deployment guide series.

## Summary

This source describes the step-by-step procedure for importing dashboards into an Apache Superset instance for use with OpenG2P applications. Dashboard files are sourced from the `openg2p-superset-reports` GitHub repository and packaged as a ZIP file for upload. The import flow requires the user to first configure a database connection in Superset settings, then upload the ZIP via the Import Dashboards UI, supplying a database password. Post-import verification involves checking the Dashboards tab and confirming all components render correctly.

## Key claims

- Dashboard files are maintained in the `OpenG2P/openg2p-superset-reports` repository on GitHub (develop branch).
- The import procedure requires cloning that repository and converting the relevant dashboard files into a ZIP archive.
- A database connection must be added in Superset (Settings → Database Connections → Add Database) before importing a dashboard that depends on it.
- Dashboard import is triggered via the "Import Dashboards" button in the top-right corner of the main Superset dashboard view.
- A database password is required at import time for authentication against the configured database.
- Post-import verification is done by navigating to the Dashboards tab and opening the newly imported dashboard.

## Terminology introduced

- **Superset UI** — the web interface of Apache Superset as deployed in an OpenG2P environment for analytics and reporting.
- **Dashboard ZIP file** — the packaged export format used by Superset for migrating or restoring dashboards between instances.
- **openg2p-superset-reports** — the OpenG2P GitHub repository containing pre-built Superset dashboard definitions.

## Cross-references

- Apache Superset (external analytics/reporting tool used by OpenG2P applications)
- OpenG2P Superset Reports repository (`OpenG2P/openg2p-superset-reports`)
- Database Connections configuration within Superset

## Notes for synthesis

- The source does not specify which OpenG2P modules or services have pre-built dashboards in the `openg2p-superset-reports` repo; synthesis passes covering reporting or analytics entities should cross-reference that repository directly.
- No version pinning or compatibility requirements between Superset versions and dashboard export formats are mentioned.
- The guide assumes the user already has a running Superset instance with sufficient permissions; deployment of Superset itself is out of scope here.
