---
title: Packaging OpenG2P Odoo-based Docker Images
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
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: b3d63daa7a9c55a26c0ad267fd69a74ec7829efd532d5579b6cde549b81efb91
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/deployment-guide/packaging-openg2p-docker
---
## Origin

GitBook documentation page at `gitbook/deployment/deployment-guide/packaging-openg2p-docker.md`, part of the OpenG2P deployment guide.

## Summary

This page describes how to build custom Docker images that bundle OpenG2P Odoo add-ons together with a system integrator's own custom Odoo addons. It uses the `openg2p-packaging` repository and a text-based package manifest (`my-package.txt`) to declare which Git repositories or local paths to include. A `package.sh` script downloads all declared modules, and a standard `docker build` produces the final image. Configuration can be supplied via the manifest file, a `.env` file, or environment variables, with a defined precedence order. The Docker image uses the official Docker library Odoo image as its base, and build arguments allow overriding the base version and removing unwanted Odoo addon modules by regex.

## Key claims

- The packaging workflow is hosted in `github.com/OpenG2P/openg2p-packaging`, under the `packaging/` subdirectory.
- A package is defined in a text file (e.g., `my-package.txt`); each line maps a repository name to a source URI using `git://` or `file://` schemes.
- Underscores in repository names are automatically converted to hyphens during installation (e.g., `repo_name` becomes `repo-name`).
- Environment variables prefixed with `G2P_PACKAGE_<package_name>_<repo_name>` can declare repositories as an alternative to the text file.
- Configuration precedence (highest to lowest): `.env` file → environment variable → `my-package.txt`.
- The `.env` file in the same folder is automatically picked up and can be used to overload entries from `my-package.txt`.
- The `package.sh my-package.txt` script downloads all declared packages before the Docker build step.
- `docker build` accepts `BASE_VERSION` (Odoo image tag, e.g., `17.0-20250807`) and `MODULES_TO_REMOVE` (PCRE regex) build arguments to customise the image.
- `MODULES_TO_REMOVE` performs a regex search over all Odoo addons in the image and removes matches.
- Python dependencies declared in `requirements.txt` inside each package are installed automatically.
- OpenG2P's official images are built using this same workflow via GitHub Actions.
- The base image is the official Docker Hub `odoo` library image.
- Reference package definitions are available in `packaging/packages/` directory of the packaging repo.

## Terminology introduced

- **Package** — a named text file listing one or more Odoo add-on repositories to bundle into a Docker image.
- **`G2P_PACKAGE_<package_name>_<repo_name>`** — environment variable naming convention for declaring a repository to include in a package.
- **`BASE_VERSION`** — Docker build argument that sets the tag of the upstream Odoo base image.
- **`MODULES_TO_REMOVE`** — Docker build argument accepting a PCRE regex; matching Odoo addon directories are deleted from the image.
- **`package.sh`** — shell script in the openg2p-packaging repo that downloads all repositories declared in a package text file.

## Cross-references

- `openg2p-packaging` GitHub repository (`github.com/OpenG2P/openg2p-packaging`)
- Social Registry Docker packaging guide (referenced as an example of GitHub Actions usage)
- Docker Hub official Odoo image (`hub.docker.com/_/odoo`)

## Notes for synthesis

- The page is targeted at System Integrators, not core OpenG2P contributors; this context is relevant when surfacing it in deployment or integration entity pages.
- The precedence order (`.env` > env var > text file) is slightly unusual — `.env` takes highest priority rather than explicit environment variables, which may surprise operators accustomed to standard dotenv behaviour; worth flagging in any deployment guide synthesis.
- The source references a Social Registry Docker packaging guide that lives under `_archive/`, suggesting that example may be outdated or deprecated.
- No version constraints on the packaging repo itself are stated; the `BASE_VERSION` example uses `17.0-20250807`, implying Odoo 17 is current as of the document's writing.

## Links in the source

- [https://github.com/OpenG2P/openg2p-packaging](https://github.com/OpenG2P/openg2p-packaging)
- [packaging](https://github.com/OpenG2P/openg2p-packaging/tree/main/packaging)
