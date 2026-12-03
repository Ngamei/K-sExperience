import { describe, expect, it } from "vitest";
import { cleanContent, PartnerContentSchema } from "@/lib/partner/content";
import { publicQa, QA_MAX_CUSTOM, QA_QUESTIONS, QA_SETS, qaProblems, qaQuestionText } from "@/lib/partner/qa";
import { applyPartnerOverlay } from "@/lib/partner/overlay";
import { BUSINESS_TYPES, type BusinessProfileModel } from "@/lib/business/profile";

const ok = (qa: unknown) => PartnerContentSchema.safeParse({ qa }).success;

describe("D191 partner Q&A (mirrors partner_qa_ok, migration 0034)", () => {
  it("every business type has a suggested list, Pilates first with the PO's six questions, all with both languages", () => {
    for (const t of BUSINESS_TYPES) expect(QA_SETS[t].length).toBeGreaterThan(0);
    expect(QA_SETS.pilates.slice(0, 6)).toEqual(["beginners", "bring", "parking", "english_staff", "cancellation", "trial_class"]);
    expect(QA_QUESTIONS.beginners.vi).toBe("Người mới có tập được không?");
    for (const k of Object.values(QA_SETS).flat()) expect(QA_QUESTIONS[k]?.vi && QA_QUESTIONS[k]?.en).toBeTruthy();
  });

  it("accepts suggested + own questions, answered or not yet answered", () => {
    expect(ok([{ key: "beginners", a: "Có, lớp nhóm nhỏ có huấn luyện viên kèm." }, { key: "parking" }, { q: "Có phòng tắm không?", a: "Có." }])).toBe(true);
  });

  it("refuses both/neither, short or long text, unknown fields, duplicates and too many", () => {
    expect(ok([{ key: "parking", q: "Có chỗ gửi xe không?" }])).toBe(false);
    expect(ok([{ a: "Có." }])).toBe(false);
    expect(ok([{ q: "Hả?" }])).toBe(false);
    expect(ok([{ key: "parking", a: "x".repeat(1001) }])).toBe(false);
    expect(ok([{ key: "Bad Key!" }])).toBe(false);
    expect(ok([{ key: "parking", secret: "x" }])).toBe(false);
    expect(ok([{ key: "parking" }, { key: "parking" }])).toBe(false);
    expect(ok(Array.from({ length: QA_MAX_CUSTOM + 1 }, (_, i) => ({ q: `Câu hỏi số ${i}?` })))).toBe(false);
    expect(ok(Array.from({ length: 21 }, (_, i) => ({ key: `k${i}x` })))).toBe(false);
    expect(qaProblems([{ key: "a1" }, { key: "a1" }, { key: "b1", q: "x" }])).toEqual(["duplicate", "both_or_neither"]);
  });

  it("cleanContent drops blank answers (not answered yet) and trims text", () => {
    expect(cleanContent({ qa: [{ key: "parking", a: "   " }, { q: " Có phòng tắm không? ", a: " Có. " }] }).qa).toEqual([{ key: "parking" }, { q: "Có phòng tắm không?", a: "Có." }]);
  });

  it("customers only see answered questions, in the owner's order; suggested ones in their language; nothing invented", () => {
    const items = [{ key: "trial_class", a: "Có, 350.000₫." }, { key: "parking" }, { q: "Có phòng tắm không?", a: "Có." }, { key: "no_such_key", a: "x" }];
    expect(publicQa(items, "en")).toEqual([
      { id: "trial_class", q: "Is there a trial class?", a: "Có, 350.000₫.", own: false },
      { id: "own-2", q: "Có phòng tắm không?", a: "Có.", own: true },
    ]);
    expect(qaQuestionText({ key: "parking" }, "vi")).toBe("Có chỗ gửi xe không?");
    expect(publicQa(undefined, "vi")).toEqual([]);
  });

  it("the public overlay carries the published Q&A", () => {
    const m = { id: "x", name: "X", offerings: [], management: "platform" } as unknown as BusinessProfileModel;
    const out = applyPartnerOverlay(m, { content: { qa: [{ key: "parking", a: "Có." }] }, publishedAt: "2026-12-03T00:00:00Z" } as never);
    expect(out.partner?.qa).toEqual([{ key: "parking", a: "Có." }]);
  });
});
