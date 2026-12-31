import { ingestGitbook } from "./ingest/gitbook.js";
import { ingestRepos } from "./ingest/repos.js";
import { ingestDocsUrls } from "./ingest/docsUrls.js";
import { ingestSites } from "./ingest/sites.js";
import { ingestGdrive } from "./ingest/gdrive.js";
import { synthesiseSources } from "./synthesise/sources.js";
import { synthesiseEntities } from "./synthesise/entities.js";
import { synthesiseCross } from "./synthesise/cross.js";
import { lint } from "./lint.js";
import { rebuildIndex } from "./rebuildIndex.js";
import { backfillRelatedLinks } from "./backfillRelatedLinks.js";
import { linkPages } from "./linkPages.js";
import { discoverGdrive } from "./discoverGdrive.js";
import { feedbackCollect } from "./feedback/collect.js";
import { feedbackSort } from "./feedback/sort.js";
import { feedbackQuestions } from "./feedback/questions.js";
import { summariseUsage } from "./usage.js";
import { error } from "./util/log.js";

const USAGE = `
Usage:
  wiki ingest <gitbook|repos|docs-urls|sites|gdrive>
  wiki synthesise <sources|entities|cross>
  wiki discover <gdrive>
  wiki index
  wiki link-pages                   (add exact GitHub and docs links to pages; also runs after each synthesis; no LLM)
  wiki feedback <questions|collect|sort>  (from the MCP server's logs: what users ask; problems they had; suggested fixes)
  wiki lint
  wiki usage [--runs N | --run ID]  (claude calls, tokens, API-equivalent cost per run)
  wiki backfill-related-links       (one-shot — populate source-page \`related:\` arrays via alias matching; no LLM)

Examples:
  npx tsx src/cli.ts ingest gitbook
  npx tsx src/cli.ts ingest gdrive
  npx tsx src/cli.ts synthesise entities
  npx tsx src/cli.ts discover gdrive
  npx tsx src/cli.ts lint
`;

async function main(): Promise<void> {
  const [, , cmd, sub, arg3] = process.argv;

  if (!cmd) {
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "ingest") {
    if (sub === "gitbook") {
      await ingestGitbook();
      return await ingestDocsUrls();
    }
    // All OpenG2P repos are on GitHub; "github-repos" is kept as an alias.
    if (sub === "repos" || sub === "github-repos") return await ingestRepos();
    if (sub === "docs-urls") return await ingestDocsUrls();
    if (sub === "sites") return await ingestSites();
    if (sub === "gdrive") return await ingestGdrive();
    error(`Unknown ingest target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "synthesise" || cmd === "synthesize") {
    if (sub === "sources") return await synthesiseSources();
    if (sub === "entities") return await synthesiseEntities(arg3);
    if (sub === "cross") return await synthesiseCross();
    error(`Unknown synthesise target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "usage") {
    return await summariseUsage(process.argv.slice(3));
  }

  if (cmd === "index") {
    return await rebuildIndex();
  }

  if (cmd === "link-pages") {
    return await linkPages();
  }

  if (cmd === "discover") {
    if (sub === "gdrive") return await discoverGdrive();
    error(`Unknown discover target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "backfill-related-links") {
    return await backfillRelatedLinks();
  }

  if (cmd === "feedback") {
    if (sub === "questions") return await feedbackQuestions();
    if (sub === "collect") return await feedbackCollect();
    if (sub === "sort") return await feedbackSort();
    error(`Unknown feedback target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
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
