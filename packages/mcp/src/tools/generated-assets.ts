// #generated-asset-ledger — MCP tools for recording and reviewing media made
// by EXTERNAL generators (Higgsfield, fal, ...).
//
// Hard constraint (TD-088): Atelier never calls, wraps or authenticates with a
// generator. The agent runs the generator itself, downloads the output, and
// registers the file here. Atelier only records provenance and review state.
//
// The ledger is the set of per-file sidecars (`<projectDir>/media/<file>.notes.md`)
// — there is no separate index file. Three tools:
//   atelier_register_generated — copy a downloaded output into media/ (never
//                                overwriting) and write its sidecar with
//                                generation provenance + status `candidate`.
//   atelier_list_media          — read-only inventory with ledger filters and
//                                parent → children links.
//   atelier_set_asset_status    — pick / reject / finalize, optionally rejecting
//                                the rest of the batch for the same deliverable.

import {
  constants as fsConstants,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  realpathSync,
  statSync,
  unlinkSync,
} from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  MediaAssetStatusSchema,
  MediaGenerationSchema,
  MediaNotesAuthorSchema,
  MEDIA_NOTES_HEADINGS,
  type MediaAssetStatus,
  type MediaGeneration,
  type MediaNotes,
  type MediaNotesAuthor,
  type MediaNotesFrontmatter,
} from "@a-company/atelier-schema";
import type { DocumentStore } from "../store.js";
import {
  MEDIA_DIRNAME,
  MEDIA_NOTES_SUFFIX,
  SCAFFOLD_BODY,
  classifyMedia,
  notesPathFor,
  readNotesFile,
  resolveMediaPaths,
  upsertSection,
  writeNotesFile,
  type MediaKind,
} from "../lib/media-notes-io.js";
import { isValidMediaBasenameForRename } from "../lib/rename-media.js";

// ─── Envelope helpers (mirror media-notes.ts) ─────────────────────

function ok(data: Record<string, unknown>) {
  return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, ...data }) }] };
}

function err(message: string) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify({ error: message }) }],
    isError: true as const,
  };
}

// ─── Pure helpers (exported for tests) ────────────────────────────

/** Max characters of prompt text echoed by atelier_list_media. */
export const LIST_PROMPT_MAX = 200;

/** `foo.png` + 2 → `foo-2.png`; `foo` + 3 → `foo-3`. */
export function suffixedName(name: string, n: number): string {
  const ext = extname(name);
  const stem = ext ? name.slice(0, -ext.length) : name;
  return `${stem}-${n}${ext}`;
}

/**
 * True when `name` is taken in `dir` — either the file itself or an (orphaned)
 * `<name>.notes.md` sidecar exists, so a new file never inherits stale notes.
 */
function isNameTaken(dir: string, name: string): boolean {
  return existsSync(join(dir, name)) || existsSync(join(dir, `${name}${MEDIA_NOTES_SUFFIX}`));
}

/** First basename in `dir` not taken (`name`, `name-2`, `name-3`, ...) — see isNameTaken. */
export function pickFreeName(dir: string, name: string): string {
  if (!isNameTaken(dir, name)) return name;
  for (let n = 2; n < 10_000; n++) {
    const candidate = suffixedName(name, n);
    if (!isNameTaken(dir, candidate)) return candidate;
  }
  throw new Error(`could not find a free name for ${name} in ${dir}`);
}

function truncate(text: string | undefined, max: number): string | undefined {
  if (text === undefined || text.length <= max) return text;
  return `${text.slice(0, max)}…`;
}

function dedupe(list: string[]): string[] {
  return Array.from(new Set(list));
}

function toList(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return (Array.isArray(value) ? value : [value]).map((v) => v.trim()).filter((v) => v.length > 0);
}

function isValidTargetName(name: string): boolean {
  return isValidMediaBasenameForRename(name) && !name.endsWith(MEDIA_NOTES_SUFFIX);
}

/** One media file plus its parsed sidecar (if any). */
interface LedgerEntry {
  name: string;
  absPath: string;
  notesPath: string;
  kind: MediaKind;
  sizeBytes: number;
  hasNotes: boolean;
  notes: MediaNotes | null;
}

/**
 * Non-recursive listing of `<project>/media/` (hidden files and `.notes.md`
 * sidecars skipped), sorted by name, each paired with its parsed sidecar.
 */
function readLedger(projectDir: string): LedgerEntry[] {
  const dir = join(projectDir, MEDIA_DIRNAME);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const out: LedgerEntry[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith(".")) continue;
    if (name.endsWith(MEDIA_NOTES_SUFFIX)) continue;
    const absPath = join(dir, name);
    let st;
    try {
      st = statSync(absPath);
    } catch {
      continue;
    }
    if (!st.isFile()) continue;
    const notesPath = notesPathFor(absPath);
    const hasNotes = existsSync(notesPath);
    out.push({
      name,
      absPath,
      notesPath,
      kind: classifyMedia(absPath),
      sizeBytes: st.size,
      hasNotes,
      notes: hasNotes ? readNotesFile(notesPath) : null,
    });
  }
  return out;
}

/**
 * True when `source` sits directly in `mediaDirAbs`. Compares real paths so
 * symlinked temp dirs (macOS /var → /private/var) and `..` segments can't
 * fool it. A media dir that doesn't exist yet can't contain the file.
 */
function isDirectlyInMediaDir(source: string, mediaDirAbs: string): boolean {
  if (!existsSync(mediaDirAbs)) return false;
  try {
    return realpathSync(dirname(source)) === realpathSync(mediaDirAbs);
  } catch {
    return false;
  }
}

function resolveProject(projectDir: string): string | { error: string } {
  const abs = resolve(projectDir);
  if (!existsSync(abs) || !statSync(abs).isDirectory()) {
    return { error: `projectDir "${abs}" is not a directory` };
  }
  return abs;
}

const ForArg = z
  .union([z.string(), z.array(z.string())])
  .describe(
    "Deliverable / slot ref(s) this asset is for — free text, e.g. 'episodes/012-guest/thumbnail' or 'kit/intro-card'",
  );

// ─── Tool registration ───────────────────────────────────────────

export function register(server: McpServer, _store: DocumentStore): void {
  // _store unused — the ledger lives on disk in media/ sidecars.

  server.tool(
    "atelier_register_generated",
    "Register a file produced by an EXTERNAL generator (Higgsfield, fal, etc.) into a project's media/. " +
      "Atelier never calls generators: run the generator yourself, download the output (e.g. to a temp dir), " +
      "then call this with the downloaded file's path and the generation provenance. Copies the file into " +
      "<projectDir>/media/ (never overwrites — a name collision gets -2, -3, ... before the extension) and " +
      "writes <file>.notes.md with the provenance, status 'candidate', `for` refs and `batch`. If the file " +
      "already sits directly in media/ without a sidecar it is registered in place. Never pass API keys or " +
      "credentials in `generation`.",
    {
      projectDir: z.string().describe("Absolute or cwd-relative project root"),
      file: z.string().describe("Absolute path of the downloaded generator output (must be a regular file)"),
      generation: MediaGenerationSchema.describe(
        "Provenance: tool (required), model, prompt, negative_prompt, seed, params, source_url, job_id, " +
          "parents (media basenames used as inputs / this is a variant of), generated_at (ISO)",
      ),
      for: ForArg.optional(),
      batch: z
        .string()
        .min(1)
        .optional()
        .describe("Shared id for every candidate of one generation run (e.g. 'thumb-2026-12-03-a')"),
      name: z
        .string()
        .optional()
        .describe("Target basename inside media/ (default: the source file's basename)"),
    },
    { readOnlyHint: false, destructiveHint: false },
    async ({ projectDir, file, generation, for: forArg, batch, name }) => {
      const project = resolveProject(projectDir);
      if (typeof project !== "string") return err(project.error);

      const source = resolve(file);
      if (!existsSync(source)) return err(`file does not exist: ${source}`);
      if (!statSync(source).isFile()) return err(`file is not a regular file: ${source}`);

      const requested = name ?? basename(source);
      if (!isValidTargetName(requested)) {
        return err(
          `invalid name "${requested}" — must be a bare basename (no separators, no leading dot, not *${MEDIA_NOTES_SUFFIX})`,
        );
      }

      const mediaDirAbs = join(project, MEDIA_DIRNAME);
      const forRefs = dedupe(toList(forArg));
      const gen = generation as MediaGeneration;

      // Already downloaded straight into media/ under the requested name →
      // register in place instead of making a duplicate copy.
      const inPlace = basename(source) === requested && isDirectlyInMediaDir(source, mediaDirAbs);

      let finalName: string;
      if (inPlace) {
        finalName = requested;
      } else {
        if (!existsSync(mediaDirAbs)) mkdirSync(mediaDirAbs, { recursive: true });
        finalName = pickFreeName(mediaDirAbs, requested);
      }
      const destPath = join(mediaDirAbs, finalName);
      const notesPath = notesPathFor(destPath);
      if (existsSync(notesPath)) {
        return err(
          `a sidecar already exists at ${notesPath} — refusing to overwrite it. ` +
            `Use atelier_set_asset_status / atelier_write_media_note to update an existing entry.`,
        );
      }

      if (!inPlace) {
        try {
          // COPYFILE_EXCL: fail rather than overwrite if something raced in.
          copyFileSync(source, destPath, fsConstants.COPYFILE_EXCL);
        } catch (e) {
          return err(`failed to copy ${source} → ${destPath}: ${(e as Error).message}`);
        }
      }

      const frontmatter: MediaNotesFrontmatter = {
        file: finalName,
        added: new Date().toISOString(),
        added_by: process.env.USER ?? "creator",
        tags: [],
        generation: gen,
        status: "candidate",
        ...(forRefs.length > 0 ? { for: forRefs } : {}),
        ...(batch !== undefined ? { batch } : {}),
      };
      try {
        writeNotesFile(notesPath, { frontmatter, body: SCAFFOLD_BODY });
      } catch (e) {
        // Don't leave an unregistered copy behind. Never delete an in-place file.
        if (!inPlace) {
          try {
            unlinkSync(destPath);
          } catch {
            // best effort — reported via the error below
          }
        }
        return err(`failed to write sidecar ${notesPath}: ${(e as Error).message}`);
      }

      const warnings: string[] = [];
      for (const parent of gen.parents ?? []) {
        if (!existsSync(join(mediaDirAbs, parent))) {
          warnings.push(`parent "${parent}" is not in media/`);
        }
      }
      if (finalName !== requested) {
        warnings.push(`media/${requested} already existed — registered as ${finalName}`);
      }

      return ok({
        basename: finalName,
        mediaPath: destPath,
        notesPath,
        kind: classifyMedia(destPath),
        sizeBytes: statSync(destPath).size,
        copied: !inPlace,
        status: "candidate",
        ...(warnings.length > 0 ? { warnings } : {}),
      });
    },
  );

  server.tool(
    "atelier_list_media",
    "List files in <projectDir>/media/ with their ledger state: kind, size, has_notes, tags, status, for, " +
      "batch, generation (prompt truncated) and children (files whose generation.parents include this one). " +
      "Filters: status, for (entries whose `for` includes it), batch, tool (generation.tool), kind, " +
      "generated_only. Files without a sidecar are listed unless a sidecar-based filter is set. Read-only.",
    {
      projectDir: z.string().describe("Absolute or cwd-relative project root"),
      status: MediaAssetStatusSchema.optional().describe("Only entries with this status"),
      for: z.string().optional().describe("Only entries whose `for` list includes this ref"),
      batch: z.string().optional().describe("Only entries in this batch"),
      tool: z.string().optional().describe("Only entries whose generation.tool matches"),
      kind: z.enum(["video", "image", "audio", "font", "other"]).optional(),
      generated_only: z.boolean().optional().describe("Only entries with generation provenance"),
    },
    { readOnlyHint: true, destructiveHint: false },
    async ({ projectDir, status, for: forRef, batch, tool, kind, generated_only }) => {
      const project = resolveProject(projectDir);
      if (typeof project !== "string") return err(project.error);

      const ledger = readLedger(project);

      // parent basename → child basenames, across the whole ledger.
      const children = new Map<string, string[]>();
      for (const e of ledger) {
        for (const parent of e.notes?.frontmatter.generation?.parents ?? []) {
          const list = children.get(parent) ?? [];
          list.push(e.name);
          children.set(parent, list);
        }
      }

      const sidecarFilter =
        status !== undefined ||
        forRef !== undefined ||
        batch !== undefined ||
        tool !== undefined ||
        generated_only === true;

      const entries: Record<string, unknown>[] = [];
      for (const e of ledger) {
        if (kind !== undefined && e.kind !== kind) continue;
        const fm = e.notes?.frontmatter;
        if (sidecarFilter && fm === undefined) continue;
        if (status !== undefined && fm?.status !== status) continue;
        if (forRef !== undefined && !(fm?.for ?? []).includes(forRef)) continue;
        if (batch !== undefined && fm?.batch !== batch) continue;
        if (tool !== undefined && fm?.generation?.tool !== tool) continue;
        if (generated_only === true && fm?.generation === undefined) continue;

        const entry: Record<string, unknown> = {
          name: e.name,
          kind: e.kind,
          size: e.sizeBytes,
          has_notes: e.hasNotes,
        };
        if (e.hasNotes && fm === undefined) entry.notes_malformed = true;
        if (fm !== undefined) {
          entry.tags = fm.tags;
          if (fm.status !== undefined) entry.status = fm.status;
          if (fm.for !== undefined) entry.for = fm.for;
          if (fm.batch !== undefined) entry.batch = fm.batch;
          if (fm.generation !== undefined) {
            entry.generation = {
              ...fm.generation,
              ...(fm.generation.prompt !== undefined
                ? { prompt: truncate(fm.generation.prompt, LIST_PROMPT_MAX) }
                : {}),
              ...(fm.generation.negative_prompt !== undefined
                ? { negative_prompt: truncate(fm.generation.negative_prompt, LIST_PROMPT_MAX) }
                : {}),
            };
          }
        }
        entry.children = children.get(e.name) ?? [];
        entries.push(entry);
      }

      return ok({ projectDir: project, count: entries.length, entries });
    },
  );

  server.tool(
    "atelier_set_asset_status",
    "Set the review status of a media file (candidate | picked | rejected | final) in its sidecar. " +
      "`for` ADDS deliverable refs (deduped). With exclusive=true and status picked/final, every other " +
      "candidate/picked entry in the same `batch` whose `for` refs are ALL covered by this entry's refs " +
      "becomes rejected (returned in `rejected`). An entry that shares some refs but also serves other " +
      "deliverables keeps its status and is listed in `skipped` with the reason. Optional `note` + `author` upserts that author's notes section. " +
      "The sidecar must exist (register via atelier_register_generated, or scaffold with `atelier media note`).",
    {
      projectDir: z.string().describe("Absolute or cwd-relative project root"),
      filename: z.string().describe("Bare basename of the media file"),
      status: MediaAssetStatusSchema,
      for: ForArg.optional(),
      exclusive: z
        .boolean()
        .optional()
        .describe("With picked/final: reject the other candidates of this batch for the same `for` refs"),
      note: z.string().optional().describe("Markdown note to record (replaces the author's prior section)"),
      author: MediaNotesAuthorSchema.optional().describe("Required with `note`: lux | quill | iris | creator"),
    },
    { readOnlyHint: false, destructiveHint: false },
    async ({ projectDir, filename, status, for: forArg, exclusive, note, author }) => {
      const paths = resolveMediaPaths(projectDir, filename);
      if ("error" in paths) return err(paths.error);
      if (note !== undefined && author === undefined) {
        return err("`author` is required when `note` is given (lux | quill | iris | creator)");
      }
      if (!existsSync(paths.notesPath)) {
        return err(
          `notes file not found: ${paths.notesPath} — register the file with atelier_register_generated, ` +
            `or scaffold a sidecar with \`atelier media note ${filename}\` first`,
        );
      }
      const existing = readNotesFile(paths.notesPath);
      if (existing === null) {
        return err(`notes file at ${paths.notesPath} is malformed — refusing to write into it`);
      }

      const typedStatus = status as MediaAssetStatus;
      const previousStatus = existing.frontmatter.status;
      const forRefs = dedupe([...(existing.frontmatter.for ?? []), ...toList(forArg)]);
      const frontmatter: MediaNotesFrontmatter = {
        ...existing.frontmatter,
        status: typedStatus,
        ...(forRefs.length > 0 ? { for: forRefs } : {}),
      };

      let body = existing.body;
      let noteAction: "replaced" | "appended" | undefined;
      if (note !== undefined && author !== undefined) {
        const heading = MEDIA_NOTES_HEADINGS[author as MediaNotesAuthor];
        noteAction = body.split(/\r?\n/).some((l) => l.trim() === heading) ? "replaced" : "appended";
        body = upsertSection(body, heading, `${heading}\n${note.trim()}\n`);
      }
      writeNotesFile(paths.notesPath, { frontmatter, body });

      const warnings: string[] = [];
      const rejected: string[] = [];
      const skipped: Array<{ name: string; reason: string }> = [];
      if (exclusive === true) {
        if (typedStatus !== "picked" && typedStatus !== "final") {
          warnings.push(`exclusive only applies to picked/final — ignored for status "${typedStatus}"`);
        } else if (frontmatter.batch === undefined) {
          warnings.push("entry has no batch — exclusive had no effect");
        } else if (forRefs.length === 0) {
          warnings.push("entry has no `for` refs — exclusive had no effect");
        } else {
          for (const other of readLedger(paths.project)) {
            if (other.name === filename) continue;
            const ofm = other.notes?.frontmatter;
            if (ofm === undefined) continue;
            if (ofm.batch !== frontmatter.batch) continue;
            if (ofm.status !== "candidate" && ofm.status !== "picked") continue;
            const otherRefs = ofm.for ?? [];
            if (!otherRefs.some((ref) => forRefs.includes(ref))) continue;
            const uncovered = otherRefs.filter((ref) => !forRefs.includes(ref));
            if (uncovered.length > 0) {
              skipped.push({
                name: other.name,
                reason: `also a candidate for ${uncovered.join(", ")} — status left as ${ofm.status}`,
              });
              continue;
            }
            writeNotesFile(other.notesPath, {
              frontmatter: { ...ofm, status: "rejected" },
              body: other.notes!.body,
            });
            rejected.push(other.name);
          }
        }
      }

      return ok({
        filename,
        path: paths.notesPath,
        status: typedStatus,
        previous_status: previousStatus ?? null,
        for: forRefs,
        ...(frontmatter.batch !== undefined ? { batch: frontmatter.batch } : {}),
        rejected,
        skipped,
        ...(noteAction !== undefined ? { note_action: noteAction, author } : {}),
        ...(warnings.length > 0 ? { warnings } : {}),
      });
    },
  );
}
