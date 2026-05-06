---
title: Packaging Odoo Based Docker
type: source
slug: source-gitbook-deployment-deployment-guide-packaging-openg2p-docker
sources:
  - gitbook/deployment/deployment-guide/packaging-openg2p-docker.md
related: []
tags:
  - deployment
  - docker
  - odoo
  - packaging
  - system-integrator
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: e1eef01c27d9cb819b38d97f03c66e331ced327728b5a91897f0df114ba4b530
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/packaging-openg2p-docker
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/packaging-openg2p-docker.md`, describing how to package Odoo add-on repositories into a Docker image using the OpenG2P packaging tooling.

## Summary

This page provides step-by-step instructions for System Integrators who want to create Docker images that bundle custom Odoo addons together with OpenG2P addons. The workflow centres on the `openg2p-packaging` GitHub repository and its `package.sh` script. Repositories to include are declared in a plain-text package file (e.g. `my-package.txt`), with each line naming a repository and its source (git URL or local path). Configuration can also be supplied via environment variables or a `.env` file, with a defined precedence order. After downloading packages with `package.sh`, a standard `docker build` produces the image; optional build args allow selecting a different Odoo base version or removing specific Odoo addons by regex.

## Key claims

- Packaging is driven by a text file (e.g. `my-package.txt`) where each line specifies a repo name and a source using `git://` or `file://` URI syntax.
- Repository names with underscores are automatically converted to hyphens during installation.
- Configuration can come from three sources in descending precedence: `.env` file (highest), environment variables, `my-package.txt` (lowest).
- Environment variable names follow the pattern `G2P_PACKAGE_<package_name>_<repo_name>`.
- The `./package.sh my-package.txt` command downloads all declared packages before the Docker build.
- `docker build` accepts a `BASE_VERSION` build arg to select a specific Odoo base image tag from Docker Hub.
- `docker build` accepts a `MODULES_TO_REMOVE` build arg (PCRE regex) to strip specific Odoo addons from the image.
- Community addon dependencies should be gathered into one repo and added as a line in the package file.
- Python requirements declared in `requirements.txt` inside each package are installed automatically.
- OpenG2P's own official images are built using a GitHub Action that wraps this same flow.
- Reference package definitions are available in the `packaging/packages` directory of the `openg2p-packaging` repo.

## Terminology introduced

- **package file** (`my-package.txt`) — a plain-text file enumerating repositories to bundle; one repo per line in `name = <source>` format.
- **`G2P_PACKAGE_<package_name>_<repo_name>`** — environment variable naming convention for declaring repos as part of a named package.
- **`BASE_VERSION`** — Docker build arg specifying the tag of the upstream Odoo base image.
- **`MODULES_TO_REMOVE`** — Docker build arg (PCRE regex) used to exclude specific Odoo addons from the built image.
- **`package.sh`** — the shell script in `openg2p-packaging` that downloads all declared repositories before the Docker build step.

## Cross-references

- `openg2p-packaging` GitHub repository (`https://github.com/OpenG2P/openg2p-packaging`), specifically its `packaging/` directory.
- Docker library Odoo base image on Docker Hub (`https://hub.docker.com/_/odoo`).
- Social Registry Docker packaging guide (referenced as an example of the GitHub Action approach).

## Notes for synthesis

- The page references an `_Archive` path for the Social Registry Docker packaging guide (`products/registry/registry/_archive/social-registry/developer-zone/docker-packaging-guide.md`); this is an archived document and may be stale.
- No version pinning is stated for `openg2p-packaging` itself — the example build arg uses `BASE_VERSION="17.0-20250807"` which appears to be a future/example date relative to the knowledge cutoff; treat as illustrative.
- The precedence order description lists `.env` as highest, then environment variable, then `my-package.txt` — but this is counter-intuitive (normally env vars override files); entity/concept synthesis should flag this for verification.
