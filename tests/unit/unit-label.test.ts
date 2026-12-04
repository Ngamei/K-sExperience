/** Offer price units in the reader's language (orchestrator follow-up on #84: EN sheet showed "450.000₫ / buổi"). */
import { describe, expect, it } from "vitest";
import { unitLabel } from "@/lib/i18n/unit";

describe("unitLabel", () => {
  it("translates the editor's units in English", () => {
    expect(unitLabel("buổi", "en")).toBe("session");
    expect(unitLabel("người", "en")).toBe("person");
    expect(unitLabel(" Buổi ", "en")).toBe("session");
  });
  it("keeps Vietnamese as is, and an owner's own text in every language", () => {
    expect(unitLabel("buổi", "vi")).toBe("buổi");
    expect(unitLabel("2 người / phòng", "en")).toBe("2 người / phòng");
    expect(unitLabel(undefined, "en")).toBe("");
  });
});
