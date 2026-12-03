// Tests for the generated-asset ledger MCP tools (generated-assets.ts) and the
// rename cascade's sidecar handling.
//
// Pattern mirrors rename-media.test.ts: real server + in-memory transport,
// temp dirs for the project and for "downloaded" generator outputs.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../index.js";
import { pickFreeName, suffixedName } from "./generated-assets.js";
import { renameMedia } from "../lib/rename-media.js";

// ─── Helpers ──────────────────────────────────────────────────

async function setup() {
  const { server } = createServer();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "generated-assets-test-client", version: "1.0.0" });
  await server.connect(serverTransport);
  await client.connect(clientTransport);
  return { client };
}

async function callTool(client: Client, name: string, args: Record<string, unknown> = {}) {
  const result = await client.callTool({ name, arguments: args });
  const text = (result.content as Array<{ type: string; text: string }>)[0]?.text;
  try {
    return { ...JSON.parse(text), _isError: result.isError ?? false };
  } catch {
    return { _raw: text, _isError: result.isError ?? false };
  }
}

function frontmatterOf(path: string): Record<string, any> {
  const raw = readFileSync(path, "utf-8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error(`no frontmatter in ${path}`);
  return parseYaml(m[1]) as Record<string, any>;
}

let projectDir: string;
let downloads: string;
let client: Client;

beforeEach(async () => {
  projectDir = mkdtempSync(join(tmpdir(), "atelier-ledger-proj-"));
  downloads = mkdtempSync(join(tmpdir(), "atelier-ledger-dl-"));
  ({ client } = await setup());
});

afterEach(() => {
  rmSync(projectDir, { recursive: true, force: true });
  rmSync(downloads, { recursive: true, force: true });
});

function download(name: string, content = "png-bytes"): string {
  const p = join(downloads, name);
  writeFileSync(p, content);
  return p;
}

async function register(args: Record<string, unknown>) {
  return callTool(client, "atelier_register_generated", { projectDir, ...args });
}

// ─── Pure helpers ─────────────────────────────────────────────

describe("name helpers", () => {
  it("suffixedName inserts before the extension", () => {
    expect(suffixedName("thumb.png", 2)).toBe("thumb-2.png");
    expect(suffixedName("clip.final.mp4", 3)).toBe("clip.final-3.mp4");
    expect(suffixedName("noext", 2)).toBe("noext-2");
  });

  it("pickFreeName skips taken names", () => {
    mkdirSync(join(projectDir, "media"));
    writeFileSync(join(projectDir, "media", "a.png"), "x");
    writeFileSync(join(projectDir, "media", "a-2.png"), "x");
    expect(pickFreeName(join(projectDir, "media"), "a.png")).toBe("a-3.png");
    expect(pickFreeName(join(projectDir, "media"), "b.png")).toBe("b.png");
  });

  it("pickFreeName treats an orphaned sidecar as taken", () => {
    mkdirSync(join(projectDir, "media"));
    writeFileSync(join(projectDir, "media", "o.png.notes.md"), "orphan");
    expect(pickFreeName(join(projectDir, "media"), "o.png")).toBe("o-2.png");
  });
});

// ─── atelier_register_generated ──────────────────────────────

describe("atelier_register_generated", () => {
  it("copies the file into media/ and writes a candidate sidecar with provenance", async () => {
    const src = download("out.png", "pixels");
    const res = await register({
      file: src,
      generation: {
        tool: "higgsfield",
        model: "soul",
        prompt: "warm studio portrait",
        seed: 7,
        params: { aspect_ratio: "16:9" },
        job_id: "job-1",
      },
      for: "episodes/012-guest/thumbnail",
      batch: "run-1",
    });
    expect(res._isError).toBe(false);
    expect(res.basename).toBe("out.png");
    expect(res.kind).toBe("image");
    expect(res.copied).toBe(true);
    expect(res.status).toBe("candidate");

    const media = join(projectDir, "media", "out.png");
    expect(readFileSync(media, "utf-8")).toBe("pixels");
    expect(existsSync(src)).toBe(true); // copy, not move

    const fm = frontmatterOf(`${media}.notes.md`);
    expect(fm.file).toBe("out.png");
    expect(typeof fm.added).toBe("string");
    expect(typeof fm.added_by).toBe("string");
    expect(fm.tags).toEqual([]);
    expect(fm.status).toBe("candidate");
    expect(fm.for).toEqual(["episodes/012-guest/thumbnail"]);
    expect(fm.batch).toBe("run-1");
    expect(fm.generation).toMatchObject({
      tool: "higgsfield",
      model: "soul",
      prompt: "warm studio portrait",
      seed: 7,
      params: { aspect_ratio: "16:9" },
      job_id: "job-1",
    });
    const raw = readFileSync(`${media}.notes.md`, "utf-8");
    expect(raw).toContain("## Lux notes (cinematographer)");
    expect(raw).toContain("## Creator notes");
  });

  it("never overwrites — collisions get -2, -3 before the extension", async () => {
    const a = await register({ file: download("t.png", "one"), generation: { tool: "fal" } });
    const b = await register({ file: download("t.png", "two"), generation: { tool: "fal" } });
    const c = await register({ file: download("t.png", "three"), generation: { tool: "fal" } });
    expect([a.basename, b.basename, c.basename]).toEqual(["t.png", "t-2.png", "t-3.png"]);
    expect(readFileSync(join(projectDir, "media", "t.png"), "utf-8")).toBe("one");
    expect(readFileSync(join(projectDir, "media", "t-3.png"), "utf-8")).toBe("three");
    expect(frontmatterOf(join(projectDir, "media", "t-2.png.notes.md")).file).toBe("t-2.png");
    expect(b.warnings?.[0]).toContain("t-2.png");
  });

  it("honors `name` and records parents (warning when a parent is not in media/)", async () => {
    const res = await register({
      file: download("tmp-123.png"),
      name: "thumb-v2.png",
      generation: { tool: "higgsfield", parents: ["thumb-v1.png"] },
    });
    expect(res.basename).toBe("thumb-v2.png");
    expect(res.warnings).toEqual([expect.stringContaining("thumb-v1.png")]);
    expect(frontmatterOf(join(projectDir, "media", "thumb-v2.png.notes.md")).generation.parents).toEqual([
      "thumb-v1.png",
    ]);
  });

  it("registers in place when the file already sits in media/ without a sidecar", async () => {
    mkdirSync(join(projectDir, "media"));
    const inMedia = join(projectDir, "media", "direct.png");
    writeFileSync(inMedia, "x");
    const res = await register({ file: inMedia, generation: { tool: "fal" } });
    expect(res._isError).toBe(false);
    expect(res.basename).toBe("direct.png");
    expect(res.copied).toBe(false);
    expect(existsSync(join(projectDir, "media", "direct-2.png"))).toBe(false);
  });

  it("rejects a missing source file", async () => {
    const res = await register({ file: join(downloads, "nope.png"), generation: { tool: "fal" } });
    expect(res._isError).toBe(true);
    expect(res.error).toContain("does not exist");
  });

  it("rejects a directory as the source", async () => {
    const res = await register({ file: downloads, generation: { tool: "fal" } });
    expect(res._isError).toBe(true);
    expect(res.error).toContain("not a regular file");
  });

  it.each(["../escape.png", "a/b.png", ".hidden.png", "x.png.notes.md"])(
    "rejects bad name %s",
    async (name) => {
      const res = await register({ file: download("ok.png"), name, generation: { tool: "fal" } });
      expect(res._isError).toBe(true);
      expect(existsSync(join(projectDir, "media"))).toBe(false);
    },
  );

  it("rejects a generation block without tool, or with unknown keys", async () => {
    const noTool = await register({ file: download("a.png"), generation: { model: "x" } });
    expect(noTool._isError).toBe(true);
    const extra = await register({ file: download("b.png"), generation: { tool: "fal", api_key: "k" } });
    expect(extra._isError).toBe(true);
  });

  it("skips past an orphaned sidecar instead of attaching it to the new file", async () => {
    mkdirSync(join(projectDir, "media"));
    writeFileSync(join(projectDir, "media", "o.png.notes.md"), "---\nfile: o.png\nadded: x\nadded_by: y\n---\n");
    const res = await register({ file: download("o.png"), generation: { tool: "fal" } });
    expect(res._isError).toBe(false);
    expect(res.basename).toBe("o-2.png");
    expect(existsSync(join(projectDir, "media", "o.png"))).toBe(false);
    expect(readFileSync(join(projectDir, "media", "o.png.notes.md"), "utf-8")).toContain("file: o.png");
  });

  it("in-place registration refuses when the file already has a sidecar", async () => {
    mkdirSync(join(projectDir, "media"));
    const inMedia = join(projectDir, "media", "has.png");
    writeFileSync(inMedia, "x");
    writeFileSync(`${inMedia}.notes.md`, "---\nfile: has.png\nadded: x\nadded_by: y\n---\n");
    const res = await register({ file: inMedia, generation: { tool: "fal" } });
    expect(res._isError).toBe(true);
    expect(res.error).toContain("sidecar already exists");
    expect(existsSync(join(projectDir, "media", "has-2.png"))).toBe(false);
  });

  it("detects in-place registration through a symlinked project path (realpath compare)", async () => {
    mkdirSync(join(projectDir, "media"));
    writeFileSync(join(projectDir, "media", "linked.png"), "x");
    const link = join(downloads, "proj-link");
    symlinkSync(projectDir, link);
    // projectDir given as the real path, file given through the symlink.
    const res = await register({ file: join(link, "media", "linked.png"), generation: { tool: "fal" } });
    expect(res._isError).toBe(false);
    expect(res.copied).toBe(false);
    expect(res.basename).toBe("linked.png");
    expect(existsSync(join(projectDir, "media", "linked-2.png"))).toBe(false);
  });

  it("is not in place when media/ does not exist yet (copies and creates it)", async () => {
    const res = await register({ file: download("fresh.png"), generation: { tool: "fal" } });
    expect(res.copied).toBe(true);
    expect(existsSync(join(projectDir, "media", "fresh.png"))).toBe(true);
  });

  it("removes the copied file and returns an error when the sidecar write fails", async () => {
    mkdirSync(join(projectDir, "media"));
    // A dangling symlink at the sidecar path: existsSync() says free, but the
    // write follows the link into a missing dir and throws ENOENT.
    symlinkSync(join(projectDir, "missing-dir", "x.md"), join(projectDir, "media", "boom.png.notes.md"));
    const res = await register({ file: download("boom.png"), generation: { tool: "fal" } });
    expect(res._isError).toBe(true);
    expect(res.error).toContain("failed to write sidecar");
    expect(existsSync(join(projectDir, "media", "boom.png"))).toBe(false);
  });
});

// ─── atelier_list_media ──────────────────────────────────────

async function seedLedger() {
  await register({ file: download("ref.png"), generation: { tool: "manual-upload" } });
  await register({
    file: download("a.png"),
    generation: { tool: "higgsfield", prompt: "p".repeat(500), parents: ["ref.png"] },
    for: ["ep1/thumbnail"],
    batch: "b1",
  });
  await register({
    file: download("b.png"),
    generation: { tool: "higgsfield", parents: ["ref.png"] },
    for: ["ep1/thumbnail"],
    batch: "b1",
  });
  await register({
    file: download("c.mp4"),
    generation: { tool: "fal", parents: ["a.png"] },
    for: ["ep1/intro"],
    batch: "b2",
  });
  // Plain footage: media file with no sidecar.
  writeFileSync(join(projectDir, "media", "footage.mov"), "video");
}

describe("atelier_list_media", () => {
  it("lists every file (sidecar or not) with ledger fields and children", async () => {
    await seedLedger();
    const res = await callTool(client, "atelier_list_media", { projectDir });
    expect(res._isError).toBe(false);
    const names = res.entries.map((e: any) => e.name);
    expect(names).toEqual(["a.png", "b.png", "c.mp4", "footage.mov", "ref.png"]);

    const byName = Object.fromEntries(res.entries.map((e: any) => [e.name, e]));
    expect(byName["footage.mov"]).toMatchObject({ kind: "video", has_notes: false, children: [] });
    expect(byName["footage.mov"].status).toBeUndefined();
    expect(byName["ref.png"].children).toEqual(["a.png", "b.png"]);
    expect(byName["a.png"].children).toEqual(["c.mp4"]);
    expect(byName["a.png"]).toMatchObject({ status: "candidate", batch: "b1", for: ["ep1/thumbnail"], has_notes: true });
    expect(byName["a.png"].generation.prompt.length).toBeLessThanOrEqual(201);
    expect(byName["a.png"].generation.prompt.endsWith("…")).toBe(true);
    expect(typeof byName["a.png"].size).toBe("number");
  });

  it("filters by for / batch / tool / kind / status / generated_only", async () => {
    await seedLedger();
    const names = async (args: Record<string, unknown>) =>
      (await callTool(client, "atelier_list_media", { projectDir, ...args })).entries.map((e: any) => e.name);

    expect(await names({ for: "ep1/thumbnail" })).toEqual(["a.png", "b.png"]);
    expect(await names({ batch: "b2" })).toEqual(["c.mp4"]);
    expect(await names({ tool: "higgsfield" })).toEqual(["a.png", "b.png"]);
    expect(await names({ kind: "video" })).toEqual(["c.mp4", "footage.mov"]);
    expect(await names({ generated_only: true })).toEqual(["a.png", "b.png", "c.mp4", "ref.png"]);
    expect(await names({ status: "candidate", kind: "image" })).toEqual(["a.png", "b.png", "ref.png"]);
    expect(await names({ status: "picked" })).toEqual([]);
  });

  it("returns an empty list when media/ does not exist", async () => {
    const res = await callTool(client, "atelier_list_media", { projectDir });
    expect(res.entries).toEqual([]);
    expect(res.count).toBe(0);
  });

  it("treats an unreadable sidecar as malformed instead of failing", async () => {
    mkdirSync(join(projectDir, "media"));
    writeFileSync(join(projectDir, "media", "x.png"), "x");
    mkdirSync(join(projectDir, "media", "x.png.notes.md")); // EISDIR on read
    const res = await callTool(client, "atelier_list_media", { projectDir });
    expect(res._isError).toBe(false);
    expect(res.entries[0]).toMatchObject({ name: "x.png", has_notes: true, notes_malformed: true });
  });
});

// ─── atelier_set_asset_status ────────────────────────────────

describe("atelier_set_asset_status", () => {
  const fmFor = (name: string) => frontmatterOf(join(projectDir, "media", `${name}.notes.md`));

  it("sets status and adds `for` refs (deduped), preserving other fields", async () => {
    await seedLedger();
    const res = await callTool(client, "atelier_set_asset_status", {
      projectDir,
      filename: "a.png",
      status: "picked",
      for: ["ep1/thumbnail", "ep1/youtube-card"],
    });
    expect(res._isError).toBe(false);
    expect(res.previous_status).toBe("candidate");
    expect(res.rejected).toEqual([]);
    const fm = fmFor("a.png");
    expect(fm.status).toBe("picked");
    expect(fm.for).toEqual(["ep1/thumbnail", "ep1/youtube-card"]);
    expect(fm.generation.tool).toBe("higgsfield");
    expect(fm.batch).toBe("b1");
    // Non-exclusive: the sibling is untouched.
    expect(fmFor("b.png").status).toBe("candidate");
  });

  it("exclusive pick rejects batch-mates sharing a `for` ref, and nothing else", async () => {
    await seedLedger();
    // Same batch, different `for` → must stay.
    await register({
      file: download("d.png"),
      generation: { tool: "higgsfield" },
      for: ["ep1/short-cover"],
      batch: "b1",
    });
    // Same `for`, different batch → must stay.
    await register({
      file: download("e.png"),
      generation: { tool: "higgsfield" },
      for: ["ep1/thumbnail"],
      batch: "b9",
    });
    // Same batch + for but already final → must stay.
    await register({
      file: download("f.png"),
      generation: { tool: "higgsfield" },
      for: ["ep1/thumbnail"],
      batch: "b1",
    });
    await callTool(client, "atelier_set_asset_status", { projectDir, filename: "f.png", status: "final" });

    const res = await callTool(client, "atelier_set_asset_status", {
      projectDir,
      filename: "a.png",
      status: "picked",
      exclusive: true,
    });
    expect(res._isError).toBe(false);
    expect(res.rejected).toEqual(["b.png"]);
    expect(fmFor("a.png").status).toBe("picked");
    expect(fmFor("b.png").status).toBe("rejected");
    expect(fmFor("d.png").status).toBe("candidate");
    expect(fmFor("e.png").status).toBe("candidate");
    expect(fmFor("f.png").status).toBe("final");
  });

  it("exclusive skips batch-mates that also serve other deliverables, listing them in skipped", async () => {
    await register({ file: download("p.png"), generation: { tool: "fal" }, for: ["ep1/thumb"], batch: "z" });
    await register({ file: download("q.png"), generation: { tool: "fal" }, for: ["ep1/thumb"], batch: "z" });
    await register({
      file: download("r.png"),
      generation: { tool: "fal" },
      for: ["ep1/thumb", "ep1/short-cover"],
      batch: "z",
    });
    const res = await callTool(client, "atelier_set_asset_status", {
      projectDir,
      filename: "p.png",
      status: "picked",
      exclusive: true,
    });
    expect(res.rejected).toEqual(["q.png"]);
    expect(res.skipped).toEqual([{ name: "r.png", reason: expect.stringContaining("ep1/short-cover") }]);
    expect(fmFor("q.png").status).toBe("rejected");
    expect(fmFor("r.png").status).toBe("candidate");

    // Once the pick covers both deliverables, r.png is rejected too.
    const again = await callTool(client, "atelier_set_asset_status", {
      projectDir,
      filename: "p.png",
      status: "final",
      for: "ep1/short-cover",
      exclusive: true,
    });
    expect(again.rejected).toEqual(["r.png"]);
    expect(again.skipped).toEqual([]);
  });

  it("exclusive without a batch is a no-op with a warning", async () => {
    await register({ file: download("solo.png"), generation: { tool: "fal" }, for: "x" });
    const res = await callTool(client, "atelier_set_asset_status", {
      projectDir,
      filename: "solo.png",
      status: "final",
      exclusive: true,
    });
    expect(res.rejected).toEqual([]);
    expect(res.warnings[0]).toContain("no batch");
  });

  it("upserts an author note when note + author are given, keeping other sections", async () => {
    await seedLedger();
    const notesPath = join(projectDir, "media", "a.png.notes.md");
    writeFileSync(notesPath, `${readFileSync(notesPath, "utf-8")}\n## Custom section\nkeep me\n`);
    const first = await callTool(client, "atelier_set_asset_status", {
      projectDir,
      filename: "a.png",
      status: "picked",
      note: "Strongest face read at mobile size.",
      author: "creator",
    });
    expect(first.note_action).toBe("replaced"); // scaffold already has the heading
    const raw = readFileSync(notesPath, "utf-8");
    expect(raw).toContain("## Creator notes\nStrongest face read at mobile size.");
    expect(raw).toContain("## Custom section\nkeep me");
    expect(raw).toContain("## Lux notes (cinematographer)");
  });

  it("requires author with note", async () => {
    await seedLedger();
    const res = await callTool(client, "atelier_set_asset_status", {
      projectDir,
      filename: "a.png",
      status: "picked",
      note: "x",
    });
    expect(res._isError).toBe(true);
    expect(res.error).toContain("author");
  });

  it("errors when the sidecar does not exist, pointing at register / media note", async () => {
    await seedLedger();
    const res = await callTool(client, "atelier_set_asset_status", {
      projectDir,
      filename: "footage.mov",
      status: "picked",
    });
    expect(res._isError).toBe(true);
    expect(res.error).toContain("atelier_register_generated");
    expect(res.error).toContain("atelier media note");
  });

  it("rejects path-like filenames", async () => {
    const res = await callTool(client, "atelier_set_asset_status", {
      projectDir,
      filename: "../x.png",
      status: "picked",
    });
    expect(res._isError).toBe(true);
  });

  it("preserves a pre-ledger sidecar's existing fields when adding status", async () => {
    mkdirSync(join(projectDir, "media"));
    writeFileSync(join(projectDir, "media", "old.mov"), "v");
    writeFileSync(
      join(projectDir, "media", "old.mov.notes.md"),
      "---\nfile: old.mov\nadded: 2026-01-01T00:00:00.000Z\nadded_by: matt\ntags:\n  - interview\nconstraints:\n  do_not:\n    - no CTA\n---\n\n## Creator notes\nhello\n",
    );
    const res = await callTool(client, "atelier_set_asset_status", {
      projectDir,
      filename: "old.mov",
      status: "final",
      for: "ep1/main",
    });
    expect(res._isError).toBe(false);
    const fm = fmFor("old.mov");
    expect(fm).toMatchObject({
      file: "old.mov",
      added_by: "matt",
      tags: ["interview"],
      constraints: { do_not: ["no CTA"] },
      status: "final",
      for: ["ep1/main"],
    });
    expect(readFileSync(join(projectDir, "media", "old.mov.notes.md"), "utf-8")).toContain("## Creator notes\nhello");
  });
});

// ─── rename cascade: sidecar move + parents rewrite ──────────

describe("renameMedia — sidecar cascade", () => {
  function writeDoc() {
    writeFileSync(
      join(projectDir, "project.atelier"),
      JSON.stringify({ version: "1.0", name: "t", canvas: { width: 10, height: 10 }, layers: [] }),
    );
  }

  it("moves the sidecar (rewriting file:) and rewrites other sidecars' parents", async () => {
    await seedLedger();
    writeDoc();
    const result = await renameMedia({ projectDir, oldBasename: "ref.png", newBasename: "brand-ref.png" });
    expect(result.notesRenamed).toBe(true);
    expect(result.parentsUpdated).toEqual(["a.png", "b.png"]);
    expect(existsSync(join(projectDir, "media", "ref.png.notes.md"))).toBe(false);
    expect(frontmatterOf(join(projectDir, "media", "brand-ref.png.notes.md")).file).toBe("brand-ref.png");
    expect(frontmatterOf(join(projectDir, "media", "a.png.notes.md")).generation.parents).toEqual(["brand-ref.png"]);
    expect(frontmatterOf(join(projectDir, "media", "c.mp4.notes.md")).generation.parents).toEqual(["a.png"]);

    const list = await callTool(client, "atelier_list_media", { projectDir });
    const ref = list.entries.find((e: any) => e.name === "brand-ref.png");
    expect(ref.children).toEqual(["a.png", "b.png"]);
  });

  it("dryRun reports parentsUpdated without touching sidecars", async () => {
    await seedLedger();
    writeDoc();
    const result = await renameMedia({ projectDir, oldBasename: "a.png", newBasename: "z.png", dryRun: true });
    expect(result.notesRenamed).toBe(true); // the move WOULD happen
    expect(result.parentsUpdated).toEqual(["c.mp4"]);
    expect(existsSync(join(projectDir, "media", "a.png.notes.md"))).toBe(true);
    expect(frontmatterOf(join(projectDir, "media", "c.mp4.notes.md")).generation.parents).toEqual(["a.png"]);
  });

  it("refuses when the destination sidecar already exists, before any rename", async () => {
    await seedLedger();
    writeDoc();
    writeFileSync(join(projectDir, "media", "new.png.notes.md"), "orphan");
    await expect(
      renameMedia({ projectDir, oldBasename: "a.png", newBasename: "new.png" }),
    ).rejects.toThrow(/destination file already exists/);
    expect(existsSync(join(projectDir, "media", "a.png"))).toBe(true);
    expect(existsSync(join(projectDir, "media", "a.png.notes.md"))).toBe(true);
  });

  it("refuses when an orphaned destination sidecar exists even if the file has no sidecar", async () => {
    await seedLedger();
    writeDoc();
    writeFileSync(join(projectDir, "media", "renamed.mov.notes.md"), "orphan");
    await expect(
      renameMedia({ projectDir, oldBasename: "footage.mov", newBasename: "renamed.mov" }),
    ).rejects.toThrow(/destination file already exists/);
    expect(existsSync(join(projectDir, "media", "footage.mov"))).toBe(true);
  });

  it("refuses with a clear error when the source sidecar cannot be read", async () => {
    await seedLedger();
    writeDoc();
    mkdirSync(join(projectDir, "media", "footage.mov.notes.md")); // EISDIR on read
    await expect(
      renameMedia({ projectDir, oldBasename: "footage.mov", newBasename: "renamed.mov" }),
    ).rejects.toThrow(/cannot read notes sidecar/);
    expect(existsSync(join(projectDir, "media", "footage.mov"))).toBe(true);
  });
});
