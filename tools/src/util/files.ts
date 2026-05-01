import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

export async function ensureDir(p: string): Promise<void> {
  await mkdir(p, { recursive: true });
}

export async function writeFileEnsured(p: string, content: string): Promise<void> {
  await ensureDir(dirname(p));
  await writeFile(p, content, "utf8");
}

export async function readFileSafe(p: string): Promise<string | null> {
  try {
    return await readFile(p, "utf8");
  } catch (e: unknown) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

export async function* walk(dir: string, exclude: (p: string) => boolean = () => false): AsyncGenerator<string> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (exclude(full)) continue;
    if (entry.isDirectory()) {
      yield* walk(full, exclude);
    } else if (entry.isFile()) {
      yield full;
    }
  }
}

export function sha256(content: string): string {
  return createHash("sha256").update(content).digest("hex");
}

export async function fileExists(p: string): Promise<boolean> {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

export function rel(from: string, to: string): string {
  return relative(from, to).split(/[\\/]/).join("/");
}
