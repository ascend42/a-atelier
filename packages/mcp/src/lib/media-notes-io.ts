// #mcp-media-notes-io — shared sidecar (`<file>.notes.md`) IO for MCP tools.
//
// Used by tools/media-notes.ts, tools/generated-assets.ts and
// lib/rename-media.ts. MCP does NOT depend on the CLI package (cycle), so the
// canonical helpers in `packages/cli/src/lib/media-notes.ts` and
// `packages/cli/src/lib/media-project.ts` are mirrored here. Keep the two in
// sync: frontmatter split, serialize shape, scaffold body, kind table.

import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";
import {
  MediaNotesFrontmatterSchema,
  MEDIA_NOTES_HEADINGS,
  type MediaNotes,
} from "@a-company/atelier-schema";

/** Sidecar filename suffix appended to every media file's basename. */
export const MEDIA_NOTES_SUFFIX = ".notes.md";

/** Subdirectory inside a project that holds source media. */
export const MEDIA_DIRNAME = "media";

/** Closed kind enum (mirrors cli/lib/media-project.ts). */
export type MediaKind = "video" | "image" | "audio" | "font" | "other";

const KIND_EXTENSIONS: Record<Exclude<MediaKind, "other">, ReadonlySet<string>> = {
  video: new Set([".mp4", ".mov", ".webm", ".mkv", ".avi"]),
  image: new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif"]),
  audio: new Set([".mp3", ".wav", ".m4a", ".ogg", ".flac", ".aac"]),
  font: new Set([".ttf", ".otf", ".woff", ".woff2"]),
};

/** Classify a file by (case-insensitive) extension. Unknown → "other". */
export function classifyMedia(path: string): MediaKind {
  const ext = extname(path).toLowerCase();
  for (const [kind, exts] of Object.entries(KIND_EXTENSIONS) as Array<
    [Exclude<MediaKind, "other">, ReadonlySet<string>]
  >) {
    if (exts.has(ext)) return kind;
  }
  return "other";
}

/** Canonical sidecar path for a media file. Pure. */
export function notesPathFor(mediaAbsPath: string): string {
  return `${mediaAbsPath}${MEDIA_NOTES_SUFFIX}`;
}

/**
 * Resolve `<projectDir>/media/<filename>` and its sidecar. Refuses any
 * filename that includes a path separator — callers are expected to pass a
 * bare basename, never a path.
 */
export function resolveMediaPaths(
  projectDir: string,
  filename: string,
): { project: string; mediaPath: string; notesPath: string } | { error: string } {
  const absProject = resolve(projectDir);
  if (!existsSync(absProject) || !statSync(absProject).isDirectory()) {
    return { error: `projectDir "${absProject}" is not a directory` };
  }
  if (filename.includes("/") || filename.includes("\\") || filename === "..") {
    return { error: `filename must be a bare basename (got "${filename}")` };
  }
  const mediaPath = join(absProject, MEDIA_DIRNAME, filename);
  return { project: absProject, mediaPath, notesPath: notesPathFor(mediaPath) };
}

/** Split `---\n<yaml>\n---\n<body>`. Null when there is no leading fence. */
export function splitFrontmatter(raw: string): { frontmatter: string; body: string } | null {
  const trimmed = raw.replace(/^﻿/, "");
  if (!trimmed.startsWith("---")) return null;
  const lines = trimmed.split(/\r?\n/);
  if (lines[0].trim() !== "---") return null;
  let closeIdx = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === "---") {
      closeIdx = i;
      break;
    }
  }
  if (closeIdx === -1) return null;
  return {
    frontmatter: lines.slice(1, closeIdx).join("\n"),
    body: lines.slice(closeIdx + 1).join("\n").replace(/^\n+/, ""),
  };
}

/** Parse sidecar text. Null when the frontmatter is missing / invalid. */
export function parseNotesText(raw: string): MediaNotes | null {
  const split = splitFrontmatter(raw);
  if (split === null) return null;
  let parsed: unknown;
  try {
    parsed = parseYaml(split.frontmatter);
  } catch {
    return null;
  }
  const validated = MediaNotesFrontmatterSchema.safeParse(parsed);
  if (!validated.success) return null;
  return { frontmatter: validated.data, body: split.body };
}

/** Serialize to the canonical `---\n<yaml>---\n\n<body>` shape. */
export function serializeNotes(notes: MediaNotes): string {
  const yamlText = stringifyYaml(notes.frontmatter);
  const body = notes.body.endsWith("\n") ? notes.body : `${notes.body}\n`;
  return `---\n${yamlText}---\n\n${body}`;
}

/** Read + validate a sidecar. Null when absent or malformed. */
export function readNotesFile(notesPath: string): MediaNotes | null {
  if (!existsSync(notesPath)) return null;
  let raw: string;
  try {
    raw = readFileSync(notesPath, "utf-8");
  } catch {
    // Unreadable counts as missing / malformed.
    return null;
  }
  return parseNotesText(raw);
}

export function writeNotesFile(notesPath: string, notes: MediaNotes): void {
  writeFileSync(notesPath, serializeNotes(notes), "utf-8");
}

/**
 * Replace the section that starts at `heading` (up to the next `## ` line)
 * with `newBlock`, or append it when absent. Pure string work.
 */
export function upsertSection(body: string, heading: string, newBlock: string): string {
  const lines = body.split(/\r?\n/);
  let startIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === heading) {
      startIdx = i;
      break;
    }
  }
  if (startIdx === -1) {
    const existing = body.trimEnd();
    return existing.length > 0 ? `${existing}\n\n${newBlock.trimEnd()}\n` : `${newBlock.trimEnd()}\n`;
  }
  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i++) {
    if (lines[i].startsWith("## ")) {
      endIdx = i;
      break;
    }
  }
  const before = lines.slice(0, startIdx);
  const after = lines.slice(endIdx);
  const replacement = newBlock.split(/\r?\n/);
  while (replacement.length > 0 && replacement[replacement.length - 1] === "") {
    replacement.pop();
  }
  const joined = [...before, ...replacement];
  if (after.length > 0 && after[0].startsWith("## ")) {
    joined.push("");
  }
  joined.push(...after);
  return joined.join("\n").replace(/\n+$/, "\n");
}

/** Starter body for a freshly scaffolded sidecar (mirrors cli SCAFFOLD_BODY). */
export const SCAFFOLD_BODY = `${MEDIA_NOTES_HEADINGS.lux}
> (Lux will write composition + palette + staging notes here when she first uses this media.)

${MEDIA_NOTES_HEADINGS.quill}
> (Quill will write intent + narrative-fit notes here.)

${MEDIA_NOTES_HEADINGS.iris}
> (Iris will note how this got used in builds, plus any post-use observations.)

${MEDIA_NOTES_HEADINGS.creator}
> (Your space. Add tags, rules, references, or comments anytime.)
`;
