import { describe, expect, it } from "vitest";
import { classify, trialQuery } from "@/lib/data/vietmap-trial";

describe("VietMap trial helpers", () => {
  it("asks for house number + street + district (or ward) + city", () => {
    expect(trialQuery("8A/9C2 Thái Văn Lung, Quận 1, TP. Hồ Chí Minh")).toBe("8A/9C2 Thái Văn Lung, Quận 1, Hồ Chí Minh");
    expect(trialQuery("38 Đông Du", "Phường Sài Gòn")).toBe("38 Đông Du, Phường Sài Gòn, Hồ Chí Minh");
    expect(trialQuery("110 Hoàng Văn Thụ, Phú Nhuận, TP. Hồ Chí Minh", "Phường Đức Nhuận")).toBe("110 Hoàng Văn Thụ, Phú Nhuận, Hồ Chí Minh");
  });
  it("classifies VietMap's result against our record", () => {
    const ours: [number, number] = [106.7, 10.78];
    expect(classify("26 Lê Thị Riêng, Quận 1", ours, { lat: 10.7801, lng: 106.7001, street: "Lê Thị Riêng", hs_num: "26" }).cls).toBe("door-match");
    expect(classify("26 Lê Thị Riêng, Quận 1", ours, { lat: 10.7801, lng: 106.7001, street: "Đường Lê Thị Riêng", hs_num: "30" }).cls).toBe("street-only");
    expect(classify("26 Lê Thị Riêng, Quận 1", ours, { lat: 10.7801, lng: 106.7001, street: "Lê Lợi", hs_num: "26" }).cls).toBe("different-street");
    expect(classify("26 Lê Thị Riêng, Quận 1", ours, { lat: 10.80, lng: 106.72, street: "Lê Thị Riêng", hs_num: "26" }).cls).toBe("far");
    expect(classify("26 Lê Thị Riêng, Quận 1", ours, null).cls).toBe("no-result");
    expect(classify("26 Lê Thị Riêng, Quận 1", ours, { lat: 10.7801, lng: 106.7001, street: "Lê Thị Riêng", hs_num: "26" }).movedM).toBe(16);
  });
});
