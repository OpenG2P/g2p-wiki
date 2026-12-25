#!/usr/bin/env bash
#
# Pulls upstream docs and repo changes and refreshes the wiki end-to-end.
#
# Steps:
#   1. git pull on openg2p-documentation (fast-forward only)
#   2. Docs: incremental gitbook ingest, live page addresses, linked Drive
#      files, playbook mirror
#   3. Repos: structural files of every OpenG2P repo on GitHub
#   4. Entity pages (only repos whose content changed)
#   5. Source pages (only changed documents; removes pages whose source is gone)
#   6. Cross synthesis (concept + comparison pages)
#   7. Lint
#
# Links to code and docs are added after each synthesis step (see link:pages).
#
# Run from anywhere:
#   /path/to/g2p-wiki/tools/update.sh
# Or from inside tools/:
#   ./update.sh
#
# Configuration via env (optional):
#   OPENG2P_DOCS_PATH  — path to openg2p-documentation clone
#   SYNTHESISE_INCLUDE_PREFIX — narrow synthesis to a subtree
#

set -euo pipefail

# Resolve directory of this script, regardless of how invoked.
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Pull env from .env if present, but don't fail if missing.
if [[ -f .env ]]; then
  set -a
  # shellcheck source=/dev/null
  source .env
  set +a
fi

# Synthesis shells out to the `claude` CLI hundreds of times. Stop it from
# self-updating mid-run: an update swaps the binary out and every remaining
# call fails with `spawn claude ENOENT` (seen 2026-12-19). Scoped to this
# script's processes; the user's own Claude Code setting is untouched.
export DISABLE_AUTOUPDATER=1

DOCS_PATH="${OPENG2P_DOCS_PATH:-../openg2p-documentation}"
DOCS_ABS="$( cd "$SCRIPT_DIR/../$DOCS_PATH" 2>/dev/null && pwd )" || {
  # Allow absolute paths.
  if [[ -d "$DOCS_PATH" ]]; then
    DOCS_ABS="$DOCS_PATH"
  else
    echo "ERROR: openg2p-documentation not found at: $DOCS_PATH" >&2
    exit 1
  fi
}

echo "================================================================"
echo " g2p-wiki update — $(date '+%Y-%m-%d %H:%M:%S')"
echo " docs:  $DOCS_ABS"
echo " wiki:  $(cd .. && pwd)"
echo "================================================================"

echo
echo "[1/7] Pulling openg2p-documentation..."
git -C "$DOCS_ABS" pull --ff-only

echo
echo "[2/7] Incremental gitbook ingest..."
npm run --silent ingest:gitbook

echo
echo "[2/7] Google Drive ingest (auto-discovered from gitbook)..."
npm run --silent ingest:gdrive

echo
echo "[2/7] Mirror playbooks (verbatim, bypasses synthesis)..."
npm run --silent mirror:playbooks

echo
echo "[3/7] Repos ingest..."
npm run --silent ingest:repos

echo
echo "[4/7] Incremental entities synthesis..."
npm run --silent synthesise:entities

echo
echo "[5/7] Incremental sources synthesis..."
npm run --silent synthesise:sources

echo
echo "[6/7] Cross synthesis (concepts + comparisons)..."
npm run --silent synthesise:cross

echo
echo "[7/7] Lint..."
npm run --silent lint || {
  echo "WARN: lint reported errors. Inspect output above." >&2
}

echo
echo "================================================================"
echo " Update complete — $(date '+%Y-%m-%d %H:%M:%S')"
echo "================================================================"
