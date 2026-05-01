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

## Order of operations

A clean run from empty state:

```bash
npm run ingest:gitbook
npm run ingest:repos
npm run ingest:sites
npm run synthesise:sources
npm run synthesise:entities
npm run synthesise:cross
npm run lint
```

Each ingest is idempotent — re-running detects unchanged sources and skips.
Synthesis re-runs only on changed inputs.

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
