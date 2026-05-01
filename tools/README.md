# g2p-wiki tools

Ingest, synthesis, and lint tooling for the wiki.

## Setup

Requires:
- Node 22+
- The `gh` CLI, authenticated (`gh auth status`)
- The `claude` CLI, logged in (`claude login`) — synthesis runs through your existing Claude Code subscription, no separate API key needed.

```bash
npm install
cp .env.example .env
# .env is optional — defaults work for most setups.
```

## Commands

```bash
npm run ingest:gitbook       # Mirror openg2p-documentation into raw/gitbook/
npm run ingest:repos         # Pull structural files from github.com/openg2p
npm run ingest:sites         # Snapshot www.openg2p.org into raw/sites/
npm run synthesise:sources   # Per-source LLM pass: raw/ → wiki/sources/
npm run synthesise:entities  # Per-repo LLM pass: raw/repos/ → wiki/entities/
npm run synthesise:cross     # Cross-repo LLM pass: → wiki/concepts/, comparisons/
npm run lint                 # Deterministic checks across wiki/
npm run typecheck
```

Or invoke the CLI directly: `npx tsx src/cli.ts <command> <subcommand>`.

## Routine update — `update.sh`

For day-to-day refreshes after gitbook changes upstream, run the all-in-one script:

```bash
./update.sh
```

It does:

1. `git pull --ff-only` on the openg2p-documentation clone.
2. **Incremental** gitbook ingest — diffs HEAD against the previously-pinned SHA (in `raw/gitbook/manifest.yaml`) and only re-mirrors changed files. Removes deleted ones.
3. **Incremental** sources synthesis — each source page records the SHA-256 of its input in frontmatter (`source_hash`); pages whose input is unchanged are skipped. Pages whose source no longer exists are removed.
4. Cross synthesis (concept + comparison pages).
5. Lint.

Repos and entities are NOT touched by `update.sh`. Refresh them manually when needed (see below).

## Order of operations — first run from empty state

```bash
npm run ingest:gitbook
npm run ingest:repos
npm run ingest:sites
npm run synthesise:sources
npm run synthesise:entities
npm run synthesise:cross
npm run lint
```

Each ingest is idempotent. The gitbook ingest is incremental from the second run onward (compares HEAD SHA). Sources synthesis is incremental via input-hash skip. Entities, cross, and sites are full-rebuild for now — extend if needed.

## Layout

```
src/
├── cli.ts                  # dispatcher
├── config.ts               # env, paths, manifest loader
├── ingest/
│   ├── gitbook.ts
│   ├── repos.ts
│   └── sites.ts
├── synthesise/
│   ├── sources.ts          # raw/ → wiki/sources/
│   ├── entities.ts         # raw/repos/ → wiki/entities/
│   └── cross.ts            # entities → concepts + comparisons
├── lint.ts
└── util/
    ├── frontmatter.ts
    ├── llm.ts
    ├── log.ts
    └── files.ts
```
