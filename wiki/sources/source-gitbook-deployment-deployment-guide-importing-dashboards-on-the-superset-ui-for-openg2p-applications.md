---
title: Importing Dashboards on the Superset UI for OpenG2P Applications
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-importing-dashboards-on-the-superset-ui-for-openg2p-applications
sources:
  - >-
    gitbook/deployment/deployment-guide/importing-dashboards-on-the-superset-ui-for-openg2p-applications.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - superset
  - dashboards
  - deployment
  - reporting
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: efa39b850da9efc1218e9243be657fbf821da35fc0fc9531bbf47ef05369aeb1
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/importing-dashboards-on-the-superset-ui-for-openg2p-applications
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/importing-dashboards-on-the-superset-ui-for-openg2p-applications.md`.

## Summary

This source is a step-by-step operational guide for importing dashboards into Apache Superset for OpenG2P applications. It describes a five-step process: cloning the `openg2p-superset-reports` GitHub repository to obtain dashboard ZIP files, logging into the Superset UI, adding the relevant database connection via Settings → Database Connections, importing the ZIP file through the Superset dashboard import feature, and verifying the imported dashboard is functional. The guide is procedural and deployment-operator facing.

## Key claims

- Dashboard files are sourced from the `OpenG2P/openg2p-superset-reports` GitHub repository (`develop` branch), packaged as ZIP files.
- Importing requires a Superset user account with dashboard import permissions.
- Before importing a dashboard, the associated database must be registered in Superset under Settings → Database Connections.
- The import flow in Superset UI: click **Import Dashboards** (top-right), select the ZIP file, supply the database password, then confirm import.
- Post-import verification involves checking the Dashboards tab and opening the dashboard to confirm all components are functional.

## Terminology introduced

- **Superset** — Apache Superset, the dashboarding/reporting UI used by OpenG2P applications.
- **openg2p-superset-reports** — the OpenG2P GitHub repository that hosts pre-built Superset dashboard files.
- **Database Connections** — the Superset settings panel where backend data sources are registered before dashboards can be imported.

## Cross-references

- OpenG2P Superset Reports repository (`OpenG2P/openg2p-superset-reports`)
- Apache Superset (external dashboarding tool)

## Notes for synthesis

The guide is purely procedural; it does not explain which OpenG2P services or modules have dashboards, nor which databases correspond to which service. A synthesis pass linking specific dashboards to their source modules (e.g., Social Registry, PBMS) would add significant value. The database-password requirement during import implies dashboards are exported with embedded credentials or connection metadata that must be re-authenticated on import — this nuance is not explained in the source.

## Links in the source

- [repository](https://github.com/OpenG2P/openg2p-superset-reports/tree/develop)
