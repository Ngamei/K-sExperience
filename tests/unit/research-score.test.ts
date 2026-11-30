/** Sprint 5 stream E — scoring of the pilot user-research sheets (fictional sample data only). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GATE, parseSheets, passesGate, render, score } from "../../scripts/research-score";

const sample = (f: string) => ({ name: f, text: readFileSync(`research/sessions/sample/${f}`, "utf8") });
const header = readFileSync("research/sessions/observation-template.csv", "utf8").split("\n")[0];
const sheet = (...lines: string[]) => [{ name: "t.csv", text: [header, ...lines].join("\n") }];

describe("research scoring (stream E)", () => {
  const { rows, errors } = parseSheets([sample("baseline-sample.csv"), sample("day10-sample.csv")]);
  const s = score(rows);

  it("the sample sheets are valid; the blank template only lacks the first task's result", () => {
    expect(errors).toEqual([]);
    const t = parseSheets([{ name: "template", text: readFileSync("research/sessions/observation-template.csv", "utf8") }]);
    expect(t.rows.map((o) => o.task)).toEqual(["office-lunch", "vegan", "tourist", "near-me", "passport"]);
    expect(t.errors).toEqual(["template:2 office-lunch needs seconds and suitable (or gave_up = y)"]);
  });

  it("gate: suitable, not given up, no Maps switch, within 2:00 — 2:00 counts, 2:01 does not; operators excluded", () => {
    const by = (p: string) => rows.find((o) => o.participant === p && o.round === "day10" && o.task === GATE.task)!;
    expect(passesGate(by("P02"))).toBe(true);   // exactly 120 s
    expect(passesGate(by("P03"))).toBe(false);  // 121 s
    expect(passesGate(by("P04"))).toBe(false);  // opened Maps
    expect(passesGate(by("P06"))).toBe(false);  // gave up
    expect(s.gate).toEqual({ round: "day10", participants: 6, passed: 3, verdict: "not met", official: true });
  });

  it("is judged on day 10 when available; baseline alone is reported as unofficial / too few", () => {
    const b = score(rows.filter((o) => o.round === "baseline"));
    expect(b.gate).toMatchObject({ round: "baseline", official: false, verdict: "not enough sessions" });
  });

  it("per-task medians, Maps reasons and confusions", () => {
    const lunch = s.perTask.find((t) => t.task === "office-lunch")!;
    expect(lunch.rounds.find((r) => r.round === "baseline")).toMatchObject({ n: 2, medianSeconds: 175, suitable: 0.5, mapsPerAttempt: 2 });
    expect(lunch.rounds.find((r) => r.round === "day10")).toMatchObject({ n: 6 }); // the operator row (O01) is not a customer attempt
    expect(s.reasons).toMatchObject({ price: 2, hours: 2, location: 2, photos: 1 });
    expect(s.confusions.find((c) => c.task === "office-lunch")!.top).toEqual([
      ["expected gps", 2], ["no results on first screen", 2], ["price not recorded unclear", 2], // ties: alphabetical
    ]);
  });

  it("never copies quotes into the committed results", () => {
    const md = render(s, errors, "research/sessions/sample");
    expect(md).not.toContain("fictional sample row");
    expect(md).toContain("❌ not met");
  });

  it("rejects names, personal data, unknown codes and impossible values", () => {
    const { errors: e } = parseSheets(sheet(
      "Lan,office-worker,day10,office-lunch,vi,90,x,y,,0,,n,,",
      "P01,office-worker,day10,office-lunch,vi,90,x,y,,0,,n,call me 0903 123 456,",
      "P02,chef,day10,office-lunch,vi,90,x,y,,0,,n,,",
      "P03,expat,day10,office-lunch,en,1.5,x,y,,1,price;hours,n,,",
      "P04,expat,day10,lunch,en,90,x,y,,0,,n,,",
      "P05,expat,day10,office-lunch,en,,x,,,0,,n,,",
    ));
    const all = e.join("\n");
    expect(all).toMatch(/participant "Lan" must be a code/);
    expect(all).toMatch(/confusions looks like an email or phone number/);
    expect(all).toMatch(/group "chef"/);
    expect(all).toMatch(/seconds "1.5" must be a whole number/);
    expect(all).toMatch(/maps_reason lists 2 reasons for 1 switches/);
    expect(all).toMatch(/task "lunch"/);
    expect(all).toMatch(/office-lunch needs seconds and suitable/);
  });
});
