import { appendFile } from "node:fs/promises";
import { resolve } from "node:path";
import { WIKI_DIR } from "../config.js";

const LOG_PATH = resolve(WIKI_DIR, "log.md");

export type LogKind = "ingest" | "synthesise" | "lint" | "lesson-promoted";

function nowISO(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export async function logEvent(kind: LogKind, summary: string, details: string[] = []): Promise<void> {
  const lines = [
    "",
    `## ${nowISO()} ${kind}: ${summary}`,
    ...details.map((d) => `- ${d}`),
    "",
  ];
  await appendFile(LOG_PATH, lines.join("\n"), "utf8");
}

export function info(...msg: unknown[]): void {
  console.log("[info]", ...msg);
}

export function warn(...msg: unknown[]): void {
  console.warn("[warn]", ...msg);
}

export function error(...msg: unknown[]): void {
  console.error("[error]", ...msg);
}
