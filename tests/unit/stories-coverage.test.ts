import path from "node:path";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkReferences, coverage, isGwt, parseStories, renderChecklist, readPlaywright, readVitest, storyFiles, tableIds, testFileMap, type Results } from "../../scripts/stories-coverage";

const root = path.resolve(__dirname, "../..");
const story = (id: string, extra = "") => `### ${id} · Do a thing

\`\`\`yaml
id: ${id}
role: customer
requirement: approved
implemented: yes
flows: [9]
rules: [BR-X-01]
decisions: [D1]
tests:
  - e2e-auth/a.spec.ts :: books a class
manual_qa: none
production: none${extra}
\`\`\`
`;
const files = new Map([["e2e-auth/a.spec.ts", 'test("books a class at the studio", …)'], ["tests/unit/b.test.ts", 'it("[US-99.2] tags its story", …)']]);
const noRun: Results = { runs: [], tests: [] };

describe("D209 stories:coverage — parsing", () => {
  it("reads the heading, the yaml fields and block lists", () => {
    const { stories, errors } = parseStories([{ name: "x.md", text: story("US-9.3") }]);
    expect(errors).toEqual([]);
    expect(stories[0]).toMatchObject({ id: "US-9.3", title: "Do a thing", flows: ["9"], rules: ["BR-X-01"], tests: [{ file: "e2e-auth/a.spec.ts", title: "books a class" }] });
  });

  it("refuses duplicates, bad values, a built 'proposed' story and an undated manual record", () => {
    const bad = story("US-1.1").replace("implemented: yes", "implemented: maybe").replace("manual_qa: none", "manual_qa: looked fine");
    const proposed = story("US-1.2").replace("requirement: approved", "requirement: proposed");
    const { errors } = parseStories([{ name: "a.md", text: story("US-9.3") + "\n" + bad + "\n" + proposed }, { name: "b.md", text: story("US-9.3") }]);
    expect(errors.join("\n")).toMatch(/implemented must be/);
    expect(errors.join("\n")).toMatch(/manual_qa must be/);
    expect(errors.join("\n")).toMatch(/proposed requirement cannot be implemented/);
    expect(errors.join("\n")).toMatch(/US-9.3: duplicate ID/);
  });

  it("flags unknown rules and open decisions", () => {
    const { stories } = parseStories([{ name: "x.md", text: story("US-9.3").replace("decisions: [D1]", "decisions: [D1, OD-99]") }]);
    expect(checkReferences(stories, new Set(["BR-Y-01"]), new Set())).toEqual(["x.md US-9.3: unknown rule BR-X-01", "x.md US-9.3: unknown open decision OD-99"]);
  });
});

describe("D209 stories:coverage — the five levels stay separate", () => {
  const { stories } = parseStories([{ name: "x.md", text: story("US-9.3") + "\n" + story("US-99.2").replace(/tests:\n {2}- .*\n/, "tests: []\n") }]);

  it("a linked test without results is 'not run', never passed", () => {
    const { rows } = coverage(stories, files, noRun);
    expect(rows.find((r) => r.id === "US-9.3")).toMatchObject({ testLinked: true, automated: "not run", manualQa: null, production: null });
  });

  it("links a test that names the story ID in its title", () => {
    const { rows } = coverage(stories, files, noRun);
    expect(rows.find((r) => r.id === "US-99.2")?.linked).toEqual([{ ref: "tests/unit/b.test.ts :: [US-99.2]", via: "story ID in title", found: true }]);
  });

  it("passes only when every linked test ran and passed; one failure fails the story", () => {
    const pass: Results = { runs: [{ name: "x", startedAt: null }], tests: [{ file: "e2e-auth/a.spec.ts", title: "books a class at the studio", status: "passed" }] };
    expect(coverage(stories, files, pass).rows[0].automated).toBe("passed");
    const fail: Results = { ...pass, tests: [...pass.tests, { file: "e2e-auth/a.spec.ts", title: "books a class at the studio", status: "failed" }] };
    expect(coverage(stories, files, fail).rows[0].automated).toBe("failed");
  });

  it("passing tests never set manual QA or production — those come only from dated records", () => {
    const pass: Results = { runs: [], tests: [{ file: "e2e-auth/a.spec.ts", title: "books a class at the studio", status: "passed" }] };
    const row = coverage(stories, files, pass).rows[0];
    expect([row.manualQa, row.production]).toEqual([null, null]);
    const dated = parseStories([{ name: "x.md", text: story("US-9.3").replace("manual_qa: none", "manual_qa: 2026-12-08 · PO · booked on staging, screenshot in QA_REPORT") }]).stories;
    expect(coverage(dated, files, noRun).rows[0].manualQa).toMatch(/^2026-12-08/);
  });

  it("reports a reference to a test title that does not exist", () => {
    const { errors } = coverage(parseStories([{ name: "x.md", text: story("US-9.3").replace("books a class", "flies to the moon") }]).stories, files, noRun);
    expect(errors).toEqual(['x.md US-9.3: test "e2e-auth/a.spec.ts :: flies to the moon" not found']);
  });
});

describe("D209 stories:coverage — reporters", () => {
  it("reads Vitest and Playwright JSON (every project, nested describes)", () => {
    const v = readVitest({ startTime: 0, testResults: [{ name: path.join(root, "tests/unit/b.test.ts"), assertionResults: [{ fullName: "group [US-99.2] tags its story", status: "passed" }] }] }, root);
    expect(v.tests).toEqual([{ file: "tests/unit/b.test.ts", title: "group [US-99.2] tags its story", status: "passed" }]);
    const p = readPlaywright({ config: { rootDir: path.join(root, "e2e-auth") }, stats: { startTime: "2026-12-08T00:00:00Z" },
      suites: [{ title: "a.spec.ts", file: "a.spec.ts", specs: [{ title: "books a class at the studio", file: "a.spec.ts", tests: [{ status: "expected" }, { status: "unexpected" }] }] }] }, root, "auth");
    expect(p.tests.map((t) => [t.file, t.title, t.status])).toEqual([["e2e-auth/a.spec.ts", "books a class at the studio", "passed"], ["e2e-auth/a.spec.ts", "books a class at the studio", "failed"]]);
  });
});

describe("D209 docs/stories in the repo", () => {
  const dir = path.join(root, "docs/stories");
  const { stories, errors } = parseStories(storyFiles(dir));

  it("keeps all 73 original stories (US-1.1 … US-9.16) with their IDs", () => {
    const counts = { 1: 7, 2: 7, 3: 9, 4: 10, 5: 5, 6: 6, 7: 6, 8: 7, 9: 16 } as Record<number, number>;
    const expected = Object.entries(counts).flatMap(([f, n]) => Array.from({ length: n }, (_, i) => `US-${f}.${i + 1}`));
    expect(stories.filter((s) => s.id.startsWith("US-")).map((s) => s.id).sort()).toEqual(expected.sort());
  });

  it("every story is well-formed, its rules and open decisions exist and its test references resolve", () => {
    const refs = checkReferences(stories, tableIds(readFileSync(path.join(dir, "BUSINESS_RULES.md"), "utf8"), "BR"), tableIds(readFileSync(path.join(dir, "OPEN_DECISIONS.md"), "utf8"), "OD"));
    const cov = coverage(stories, testFileMap(root), noRun);
    expect([...errors, ...refs, ...cov.errors]).toEqual([]);
  });

  it("D210 stories exist and phases are consistent: built = released, nothing unbuilt is released", () => {
    const { stories } = parseStories(storyFiles(path.join(root, "docs/stories")));
    const ids = new Set(stories.map((s) => s.id));
    for (const id of ["NOTIF-01", "NOTIF-06", "PUB-HIST-01", "PIL-INST-01", "NFR-SEC-01", "NFR-A11Y-01"]) expect(ids.has(id), id).toBe(true);
    expect(stories.filter((s) => s.implemented !== "no" && s.phase !== "released").map((s) => s.id)).toEqual([]);
    expect(stories.filter((s) => s.implemented === "no" && s.phase === "released").map((s) => s.id)).toEqual([]);
    expect(stories.filter((s) => s.priority !== "unset").map((s) => s.id)).toEqual([]); // PO decides (OD-22)
  });

  it("nothing proposed is marked as built", () => {
    expect(stories.filter((s) => s.requirement === "proposed" && s.implemented !== "no").map((s) => s.id)).toEqual([]);
  });
});

describe("D210 stories:coverage — full story format and the manual QA checklist", () => {
  const withBody = (id: string, extra = "") => story(id, extra) + "\n**As a** customer…\n\nAcceptance criteria:\n- Given a class has room, When I book, Then I get a place.\n- Given it is full, Then I am told.\n\n_Source: test_\n";

  it("reads optional fields, defaults priority and phase to unset and collects the acceptance criteria", () => {
    const extra = "\npreconditions:\n  - I am signed in.\npermissions:\n  - Customers only.\nerror_cases:\n  - Full → told.\ndepends_on: [US-99.3]";
    const { stories, errors } = parseStories([{ name: "x.md", text: withBody("US-9.3", extra) + "\n" + withBody("US-99.3") }]);
    expect(errors).toEqual([]);
    expect(stories[0]).toMatchObject({ priority: "unset", phase: "unset", preconditions: ["I am signed in."], permissions: ["Customers only."], error_cases: ["Full → told."], depends_on: ["US-99.3"] });
    expect(stories[0].criteria).toEqual(["Given a class has room, When I book, Then I get a place.", "Given it is full, Then I am told."]);
    expect(isGwt(stories[0])).toBe(true);
  });

  it("refuses unknown priority / phase values, an unbuilt 'released' story and an unknown dependency", () => {
    const bad = withBody("US-9.3", "\npriority: urgent\nphase: soon\ndepends_on: [US-77.7]");
    const unbuilt = withBody("US-9.4").replace("implemented: yes", "implemented: no").replace("production: none", "production: none\nphase: released");
    const e = parseStories([{ name: "x.md", text: bad + "\n" + unbuilt }]).errors.join("\n");
    expect(e).toMatch(/priority must be/);
    expect(e).toMatch(/phase must be/);
    expect(e).toMatch(/depends on unknown story US-77.7/);
    expect(e).toMatch(/US-9.4: phase "released" needs implemented/);
  });

  it("the checklist lists built stories only, with their criteria as unticked steps", () => {
    const unbuilt = withBody("US-9.4").replace("implemented: yes", "implemented: no");
    const { stories } = parseStories([{ name: "x.md", text: withBody("US-9.3") + "\n" + unbuilt }]);
    const md = renderChecklist(stories);
    expect(md).toContain("## US-9.3 · Do a thing");
    expect(md).toContain("- [ ] Given a class has room, When I book, Then I get a place.");
    expect(md).not.toContain("US-9.4");
    expect(md).toContain("1 built stories · 0 manually verified");
  });
});
