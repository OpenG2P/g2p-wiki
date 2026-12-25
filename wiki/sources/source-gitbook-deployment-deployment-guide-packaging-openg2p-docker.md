---
title: Packaging Odoo-based Docker Images
type: source
slug: source-gitbook-deployment-deployment-guide-packaging-openg2p-docker
sources:
  - gitbook/deployment/deployment-guide/packaging-openg2p-docker.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - docker
  - packaging
  - odoo
  - system-integrator
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e1eef01c27d9cb819b38d97f03c66e331ced327728b5a91897f0df114ba4b530
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/packaging-openg2p-docker
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/packaging-openg2p-docker.md`, part of the OpenG2P deployment guide.

## Summary

This page documents the procedure for packaging Odoo add-on repositories into a Docker image using the `openg2p-packaging` repository. It targets system integrators who need to bundle custom Odoo addons alongside OpenG2P addons into a single distributable image. Repositories to include are declared in a plain-text package file (e.g., `my-package.txt`), referencing sources either via git URL or local filesystem path. Configuration can also be supplied through environment variables or a `.env` file, with a defined precedence order. After downloading packages with `package.sh`, a standard `docker build` produces the image, with optional build args to override the Odoo base version or strip unwanted addon modules via a PCRE regex.

## Key claims

- The `openg2p-packaging` repository and its `packaging/` directory is the canonical starting point for building custom OpenG2P Docker images.
- Each line in a package text file declares one repository: `repo_name = git://<branch>//<url>` or `repo_name = file://<local-path>`.
- Underscores in repository names are automatically converted to hyphens during installation (e.g., `repo_name` becomes `repo-name`).
- Environment variable overrides follow the pattern `G2P_PACKAGE_<package_name>_<repo_name>=<source>`.
- Precedence order (highest to lowest) for duplicate package declarations: `.env` file → environment variable → `my-package.txt`.
- The `BASE_VERSION` build arg controls which upstream Odoo image tag is used as the base (defaults to the Docker library Odoo image).
- The `MODULES_TO_REMOVE` build arg accepts a PCRE regex and strips matching Odoo addons from the image at build time.
- The `package.sh` script handles downloading all declared packages before the Docker build step.
- A GitHub Actions workflow exists for automating this flow; OpenG2P's official images are built this way.
- Python dependencies declared in each package's `requirements.txt` are installed automatically.

## Terminology introduced

- **Package file** (`my-package.txt`) — a plain-text manifest listing repositories to bundle into the Docker image, one per line.
- `G2P_PACKAGE_<package_name>_<repo_name>` — environment variable naming convention for declaring repositories without a package file.
- `BASE_VERSION` — Docker build arg for selecting the Odoo base image tag.
- `MODULES_TO_REMOVE` — Docker build arg (PCRE regex) for stripping unwanted Odoo addons from the final image.
- `package.sh` — shell script that resolves and downloads all declared packages prior to `docker build`.

## Cross-references

- OpenG2P Packaging repository (`github.com/OpenG2P/openg2p-packaging`)
- Social Registry Docker packaging guide (referenced as an example of GitHub Actions-based packaging)
- Docker library Odoo base image (`hub.docker.com/_/odoo`)

## Notes for synthesis

- The page is procedural and self-contained; confidence is high. No contradictions with other known sources.
- The precedence rule (`.env` overrides env var overrides package file) is a non-obvious operational detail worth preserving in any deployment entity page.
- The GitHub Actions integration is mentioned but not detailed here — a deeper link exists in the Social Registry developer zone archive, which may be under `_Archive` and therefore excluded from ingest.

## Links in the source

- [https://github.com/OpenG2P/openg2p-packaging](https://github.com/OpenG2P/openg2p-packaging)
- [packaging](https://github.com/OpenG2P/openg2p-packaging/tree/develop/packaging)
