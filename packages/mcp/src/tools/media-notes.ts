// @a-company/atelier-mcp — Media notes (sidecar `<file>.notes.md`) tools.
//
// Two tools:
//   atelier_get_media_notes   — pure read of a media file's notes sidecar.
//   atelier_write_media_note  — append/replace an author's section.
//
// Dependency note: the canonical readMediaNotes/appendNoteSection helpers
// live in the CLI package (`packages/cli/src/lib/media-notes.ts`). MCP does
// NOT depend on CLI (cycle), so the read+upsert logic is re-implemented in
// `../lib/media-notes-io.ts` (shared with generated-assets.ts and the rename
// cascade). This mirrors the existing duplication of recipe overlay logic in
// recipes.ts.
//
// Both tools are scoped via projectDir + filename so callers cannot read or
// write outside the project's media/ subtree. The filename argument is
// basename-only (no path separators) — defense in depth against a malformed
// path argument escaping the media/ root.

import { existsSync } from "node:fs";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  MediaNotesAuthorSchema,
  MEDIA_NOTES_HEADINGS,
  type MediaNotes,
  type MediaNotesAuthor,
  type MediaNotesFrontmatter,
} from "@a-company/atelier-schema";
import type { DocumentStore } from "../store.js";
import {
  readNotesFile,
  resolveMediaPaths,
  upsertSection,
  writeNotesFile,
} from "../lib/media-notes-io.js";

// ─── Envelope helpers (mirror mind-map.ts) ────────────────────────

function ok(data: Record<string, unknown>) {
  return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, ...data }) }] };
}

function err(message: string) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify({ error: message }) }],
    isError: true as const,
  };
}

// ─── Tool registration ───────────────────────────────────────────

export function register(server: McpServer, _store: DocumentStore): void {
  // _store unused — both tools work against the filesystem only.

  server.tool(
    "atelier_get_media_notes",
    "Read the sidecar notes file for a media entry — <projectDir>/media/<filename>.notes.md. " +
      "Returns the parsed frontmatter (file, added, added_by, tags, optional constraints) " +
      "plus the Markdown body. Returns an error envelope when the notes file is absent or " +
      "malformed; pure read, does not touch the document store.",
    {
      projectDir: z.string().describe("Absolute or cwd-relative project root"),
      filename: z.string().describe("Bare basename of the media file (e.g. 'b-roll-laptop.mp4')"),
    },
    { readOnlyHint: true, destructiveHint: false },
    async ({ projectDir, filename }) => {
      const paths = resolveMediaPaths(projectDir, filename);
      if ("error" in paths) return err(paths.error);

      if (!existsSync(paths.notesPath)) {
        return err(`notes file not found: ${paths.notesPath}`);
      }
      const notes = readNotesFile(paths.notesPath);
      if (notes === null) {
        return err(`notes file at ${paths.notesPath} is malformed (frontmatter parse / schema validation failed)`);
      }
      return ok({
        path: paths.notesPath,
        frontmatter: notes.frontmatter as unknown as Record<string, unknown>,
        body: notes.body,
      });
    },
  );

  server.tool(
    "atelier_write_media_note",
    "Append or replace an author's section in a media file's sidecar notes. " +
      "Section boundaries are detected by the per-author sentinel headings " +
      "(## Lux notes / Quill notes / Iris notes / Creator notes); a second call with the " +
      "same author replaces the prior section rather than duplicating. The notes file " +
      "MUST exist already (scaffold via `atelier media ingest` or `atelier media note`). " +
      "Mutates disk; the calling agent is tagged via the `author` argument.",
    {
      projectDir: z.string().describe("Absolute or cwd-relative project root"),
      filename: z.string().describe("Bare basename of the media file"),
      author: MediaNotesAuthorSchema.describe("Section owner: lux | quill | iris | creator"),
      section: z.string().describe("Markdown body for the section (heading is added automatically)"),
    },
    { readOnlyHint: false, destructiveHint: false },
    async ({ projectDir, filename, author, section }) => {
      const paths = resolveMediaPaths(projectDir, filename);
      if ("error" in paths) return err(paths.error);

      if (!existsSync(paths.notesPath)) {
        return err(
          `notes file not found: ${paths.notesPath} — scaffold via \`atelier media ingest\` or \`atelier media note\` first`,
        );
      }
      const existing = readNotesFile(paths.notesPath);
      if (existing === null) {
        return err(
          `notes file at ${paths.notesPath} is malformed — refusing to write into a file with unparseable frontmatter`,
        );
      }

      const typedAuthor = author as MediaNotesAuthor;
      const heading = MEDIA_NOTES_HEADINGS[typedAuthor];
      const trimmed = section.trim();
      const newBlock = `${heading}\n${trimmed}\n`;

      // Did the section already exist? Used to report action: replaced|appended.
      const hasExistingSection = existing.body
        .split(/\r?\n/)
        .some((l) => l.trim() === heading);

      const updatedBody = upsertSection(existing.body, heading, newBlock);
      const updated: MediaNotes = { frontmatter: existing.frontmatter as MediaNotesFrontmatter, body: updatedBody };
      writeNotesFile(paths.notesPath, updated);

      return ok({
        path: paths.notesPath,
        action: hasExistingSection ? "replaced" : "appended",
        author: typedAuthor,
      });
    },
  );
}
