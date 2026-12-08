# Manual QA: how to test a story and record it (level 4)

**Added:** D210, 08/12/2026. This is level 4 of the five verification levels (README.md). Automated tests never fill it
in. A person does: ChatGPT/Codex as QA, or the PO.

## Before a session

1. Pick the stories from [MANUAL_QA_CHECKLIST.md](MANUAL_QA_CHECKLIST.md). It is generated from every built story's
   acceptance criteria, so it is always current. Do not edit it.
2. Use the [SAMPLE] businesses and two browser profiles (owner and customer), as in `docs/PO_TEST_GUIDE.md`. Never
   test on a real business's page.
3. Note the build you test: the URL (preview or production) and the commit or deploy date.

## Test record (copy once per story)

```
Story:        US-9.3 · Send a booking request with my details
Tester:       <name or agent>
Date:         YYYY-MM-DD
Where:        <preview URL or production> · build <commit / deploy date>
Device:       <phone model / browser> · language VI or EN
Accounts:     <which test accounts, never passwords>

Steps and result (one line per acceptance criterion):
  [pass] Given … When … Then …
  [fail] Given … When … Then …   → what happened instead: …
  [n/a]  … (why it could not be tested)

Error cases tried (from the story's error_cases, if any):
  [pass] …

Evidence:     <screenshot / screen recording file names, or link to the QA report section>
Result:       PASS (every line passes) · FAIL · BLOCKED
```

## Recording the result

- **PASS:** set the story's field to one line: `manual_qa: 2026-12-10 · ChatGPT QA · docs/QA_REPORT.md#2026-12-10 (screenshots qa-us-9-3-*.png)`.
- **FAIL or BLOCKED:** leave `manual_qa: none`. Add the finding to `docs/QA_REPORT.md`, and add a DISC- entry if the code and the story disagree.
- Run `npm run stories:coverage`. The checklist and COVERAGE.md show the new record.
- Production checks (level 5) use the same template with “Where: production”, recorded in `production:`.

A pass on a preview build is level 4. It is level 5 only when the same check is repeated on the live site.
