import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { formatListLine, listMediaWithLedger, runMediaNote } from "./media.js";

describe("atelier media list — generated-asset ledger fields", () => {
  let projectDir: string;
  beforeEach(() => {
    projectDir = mkdtempSync(join(tmpdir(), "media-list-test-"));
    mkdirSync(join(projectDir, "media"));
  });
  afterEach(() => rmSync(projectDir, { recursive: true, force: true }));

  it("adds status / for / batch / generatedBy from sidecars; plain and legacy files unchanged", () => {
    const media = join(projectDir, "media");
    writeFileSync(join(media, "gen.png"), "x");
    writeFileSync(
      join(media, "gen.png.notes.md"),
      "---\nfile: gen.png\nadded: a\nadded_by: b\ntags: []\ngeneration:\n  tool: higgsfield\nstatus: picked\nfor:\n  - ep1/thumb\nbatch: r1\n---\n\nbody\n",
    );
    writeFileSync(join(media, "legacy.mov"), "x");
    writeFileSync(join(media, "legacy.mov.notes.md"), "---\nfile: legacy.mov\nadded: a\nadded_by: b\ntags: []\n---\n\nbody\n");
    writeFileSync(join(media, "plain.wav"), "x");

    const entries = listMediaWithLedger(projectDir);
    expect(entries.map((e) => e.name)).toEqual(["gen.png", "legacy.mov", "plain.wav"]);
    expect(entries[0]).toMatchObject({ status: "picked", for: ["ep1/thumb"], batch: "r1", generatedBy: "higgsfield" });
    expect(entries[1].status).toBeUndefined();
    expect(entries[2].generatedBy).toBeUndefined();

    expect(formatListLine(entries[0])).toMatch(/gen\.png {2}\[picked gen:higgsfield\]$/);
    expect(formatListLine(entries[1])).toMatch(/legacy\.mov$/);
    expect(formatListLine(entries[2])).toMatch(/plain\.wav$/);
  });

  it("treats an unreadable sidecar as missing instead of failing", () => {
    writeFileSync(join(projectDir, "media", "x.png"), "x");
    mkdirSync(join(projectDir, "media", "x.png.notes.md")); // EISDIR on read
    const entries = listMediaWithLedger(projectDir);
    expect(entries.map((e) => e.name)).toEqual(["x.png"]);
    expect(entries[0].status).toBeUndefined();
  });
});

describe("atelier media note --no-edit", () => {
  let projectDir: string;
  const savedEditor = process.env.EDITOR;
  beforeEach(() => {
    projectDir = mkdtempSync(join(tmpdir(), "media-note-test-"));
    mkdirSync(join(projectDir, "media"));
    writeFileSync(join(projectDir, "project.atelier"), "{}"); // resolveProjectDir only checks it exists
    writeFileSync(join(projectDir, "media", "frame-a.png"), "x");
  });
  afterEach(() => {
    rmSync(projectDir, { recursive: true, force: true });
    if (savedEditor === undefined) delete process.env.EDITOR;
    else process.env.EDITOR = savedEditor;
  });

  it("scaffolds the sidecar and never launches an editor, even with EDITOR set", () => {
    // An editor that would fail loudly if spawned; with edit:false it must not run.
    process.env.EDITOR = "/nonexistent/editor-that-must-not-run";
    const result = runMediaNote({ file: "frame-a.png", projectDir, edit: false });
    expect(result.editorLaunched).toBe(false);
    expect(result.scaffolded).toBe(true);
    expect(result.notesPath).toBe(join(projectDir, "media", "frame-a.png.notes.md"));
    expect(existsSync(result.notesPath)).toBe(true);
    expect(readFileSync(result.notesPath, "utf8")).toMatch(/^---\nfile: frame-a\.png\n/);
  });

  it("preserves an existing sidecar", () => {
    const notes = join(projectDir, "media", "frame-a.png.notes.md");
    writeFileSync(notes, "---\nfile: frame-a.png\nadded: a\nadded_by: b\ntags: []\n---\n\nmine\n");
    const result = runMediaNote({ file: "frame-a.png", projectDir, edit: false });
    expect(result.scaffolded).toBe(false);
    expect(readFileSync(notes, "utf8")).toContain("mine");
  });
});
