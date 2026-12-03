import { describe, it, expect } from "vitest";
import {
  MediaAssetStatusSchema,
  MediaGenerationSchema,
  MediaNotesFrontmatterSchema,
} from "./media-notes.js";

const legacy = {
  file: "b-roll.mp4",
  added: "2026-05-01T10:00:00.000Z",
  added_by: "creator",
  tags: ["laptop"],
  constraints: { do_not: ["no CTA beats"] },
};

describe("MediaNotesFrontmatterSchema — generated-asset ledger fields", () => {
  it("still parses a pre-ledger sidecar without the new fields", () => {
    const r = MediaNotesFrontmatterSchema.safeParse(legacy);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.generation).toBeUndefined();
      expect(r.data.status).toBeUndefined();
      expect(r.data.for).toBeUndefined();
      expect(r.data.batch).toBeUndefined();
    }
  });

  it("defaults tags when absent on a legacy sidecar", () => {
    const { tags: _tags, ...noTags } = legacy;
    const r = MediaNotesFrontmatterSchema.safeParse(noTags);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.tags).toEqual([]);
  });

  it("accepts full generation provenance + status/for/batch", () => {
    const r = MediaNotesFrontmatterSchema.safeParse({
      ...legacy,
      generation: {
        tool: "higgsfield",
        model: "soul",
        prompt: "a warm studio portrait",
        negative_prompt: "blur",
        seed: 42,
        params: { aspect_ratio: "16:9", steps: 30, nested: { a: 1 } },
        source_url: "https://example.com/out.png",
        job_id: "job-123",
        parents: ["ref.png"],
        generated_at: "2026-12-01T00:00:00.000Z",
      },
      status: "candidate",
      for: ["episodes/012-guest/thumbnail"],
      batch: "thumb-run-1",
    });
    expect(r.success).toBe(true);
  });

  it("accepts a string seed and a minimal generation block", () => {
    expect(MediaGenerationSchema.safeParse({ tool: "fal", seed: "abc" }).success).toBe(true);
  });

  it("requires generation.tool", () => {
    expect(MediaGenerationSchema.safeParse({ model: "x" }).success).toBe(false);
  });

  it("rejects unknown keys inside generation (strict)", () => {
    expect(MediaGenerationSchema.safeParse({ tool: "fal", api_key: "nope" }).success).toBe(false);
  });

  it("rejects unknown status values", () => {
    expect(MediaAssetStatusSchema.safeParse("approved").success).toBe(false);
    expect(
      MediaNotesFrontmatterSchema.safeParse({ ...legacy, status: "approved" }).success,
    ).toBe(false);
  });

  it("rejects empty for entries and empty batch", () => {
    expect(MediaNotesFrontmatterSchema.safeParse({ ...legacy, for: [""] }).success).toBe(false);
    expect(MediaNotesFrontmatterSchema.safeParse({ ...legacy, batch: "" }).success).toBe(false);
  });

  it("still rejects unknown top-level keys (strict)", () => {
    expect(MediaNotesFrontmatterSchema.safeParse({ ...legacy, rating: 5 }).success).toBe(false);
  });
});
