import { ingestGitbook } from "./ingest/gitbook.js";
import { ingestRepos } from "./ingest/repos.js";
import { ingestSites } from "./ingest/sites.js";
import { synthesiseSources } from "./synthesise/sources.js";
import { synthesiseEntities } from "./synthesise/entities.js";
import { synthesiseCross } from "./synthesise/cross.js";
import { lint } from "./lint.js";
import { rebuildIndex } from "./rebuildIndex.js";
import { backfillSourceHashes } from "./backfillSourceHashes.js";
import { error } from "./util/log.js";

const USAGE = `
Usage:
  wiki ingest <gitbook|repos|sites>
  wiki synthesise <sources|entities|cross>
  wiki index
  wiki lint
  wiki backfill-hashes              (one-shot — populate source_hash on legacy pages)

Examples:
  npx tsx src/cli.ts ingest gitbook
  npx tsx src/cli.ts synthesise entities
  npx tsx src/cli.ts backfill-hashes
  npx tsx src/cli.ts lint
`;

async function main(): Promise<void> {
  const [, , cmd, sub] = process.argv;

  if (!cmd) {
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "ingest") {
    if (sub === "gitbook") return await ingestGitbook();
    if (sub === "repos") return await ingestRepos();
    if (sub === "sites") return await ingestSites();
    error(`Unknown ingest target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "synthesise" || cmd === "synthesize") {
    if (sub === "sources") return await synthesiseSources();
    if (sub === "entities") return await synthesiseEntities();
    if (sub === "cross") return await synthesiseCross();
    error(`Unknown synthesise target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "index") {
    return await rebuildIndex();
  }

  if (cmd === "backfill-hashes") {
    return await backfillSourceHashes();
  }

  if (cmd === "lint") {
    return await lint();
  }

  error(`Unknown command: ${cmd}`);
  console.log(USAGE);
  process.exitCode = 1;
}

main().catch((e) => {
  error(e instanceof Error ? e.stack ?? e.message : String(e));
  process.exit(1);
});
