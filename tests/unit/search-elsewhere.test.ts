import { describe, expect, it } from "vitest";
import { hashtagOf, searchLinks } from "@/components/engine/search-elsewhere";

describe("search elsewhere (D124)", () => {
  it("Instagram hashtag drops spaces and diacritics, đ → d", () => {
    expect(hashtagOf("Bánh chuối nướng")).toBe("banhchuoinuong");
    expect(hashtagOf("Đậu hũ nước đường")).toBe("dauhunuocduong");
  });
  it("search links are plain encoded search URLs on each site", () => {
    const l = searchLinks("Phở");
    expect(l.tiktok).toBe("https://www.tiktok.com/search?q=Ph%E1%BB%9F%20S%C3%A0i%20G%C3%B2n");
    expect(l.x.startsWith("https://x.com/search?q=")).toBe(true);
    expect(l.maps).toBe("https://www.google.com/maps/search/?api=1&query=Ph%E1%BB%9F%2C%20H%E1%BB%93%20Ch%C3%AD%20Minh");
  });
});
