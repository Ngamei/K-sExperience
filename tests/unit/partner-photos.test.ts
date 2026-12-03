import { describe, expect, it } from "vitest";
import { makeCover, movePhoto, withAddedPhoto, withNewCover } from "@/lib/partner/photos";
import { PartnerContentSchema } from "@/lib/partner/content";

const P = (n: number) => `sample-boutique/photo000${n}.jpg`;

describe("partner photos (D195)", () => {
  it("a new cover goes first and keeps the previous cover as photo 2", () => {
    expect(withNewCover([], P(1))).toEqual([P(1)]);
    expect(withNewCover([P(1), P(2)], P(3))).toEqual([P(3), P(1), P(2)]);
  });
  it("with a full gallery, Change photo replaces the cover and keeps the others", () => {
    const full = [1, 2, 3, 4, 5, 6].map(P);
    expect(withNewCover(full, P(7))).toEqual([P(7), P(2), P(3), P(4), P(5), P(6)]);
  });
  it("adds at the end, never past 6 or twice", () => {
    expect(withAddedPhoto([P(1)], P(2))).toEqual([P(1), P(2)]);
    expect(withAddedPhoto([P(1)], P(1))).toEqual([P(1)]);
    expect(withAddedPhoto([1, 2, 3, 4, 5, 6].map(P), P(7))).toHaveLength(6);
  });
  it("moves left/right within bounds and sets a cover", () => {
    const l = [P(1), P(2), P(3)];
    expect(movePhoto(l, 1, -1)).toEqual([P(2), P(1), P(3)]);
    expect(movePhoto(l, 0, -1)).toEqual(l);
    expect(movePhoto(l, 2, 1)).toEqual(l);
    expect(makeCover(l, 2)).toEqual([P(3), P(1), P(2)]);
    expect(makeCover(l, 0)).toEqual(l);
  });
  it("the content schema accepts photos for any business type and refuses a 7th or a foreign path shape", () => {
    expect(PartnerContentSchema.safeParse({ photos: [P(1)] }).success).toBe(true);
    expect(PartnerContentSchema.safeParse({ photos: [1, 2, 3, 4, 5, 6, 7].map(P) }).success).toBe(false);
    expect(PartnerContentSchema.safeParse({ photos: ["https://evil.example.com/x.jpg"] }).success).toBe(false);
  });
});
