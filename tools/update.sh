#!/usr/bin/env bash
#
# Pulls upstream gitbook changes and refreshes the wiki end-to-end.
#
# Steps:
#   1. git pull on openg2p-documentation (fast-forward only)
#   2. Incremental gitbook ingest (only changed files re-mirror; SHA-pinned)
#   3. Incremental sources synthesis (skip pages whose input hash is unchanged;
#      remove pages whose source no longer exists)
#   4. Cross synthesis (concept + comparison pages)
#   5. Lint
#
# Repos and entities are NOT touched here. Add separately when needed.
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
echo "[1/5] Pulling openg2p-documentation..."
git -C "$DOCS_ABS" pull --ff-only

echo
echo "[2/6] Incremental gitbook ingest..."
npm run --silent ingest:gitbook

echo
echo "[3/6] Google Drive ingest (auto-discovered from gitbook)..."
npm run --silent ingest:gdrive

echo
echo "[3.5/6] Mirror playbooks (verbatim, bypasses synthesis)..."
npm run --silent mirror:playbooks

echo
echo "[4/6] Incremental sources synthesis..."
npm run --silent synthesise:sources

echo
echo "[5/6] Cross synthesis (concepts + comparisons)..."
npm run --silent synthesise:cross

echo
echo "[6/6] Lint..."
npm run --silent lint || {
  echo "WARN: lint reported errors. Inspect output above." >&2
}

echo
echo "================================================================"
echo " Update complete — $(date '+%Y-%m-%d %H:%M:%S')"
echo "================================================================"
