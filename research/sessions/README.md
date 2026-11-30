# Pilot user research kit (Sprint 5 stream E)

Everything a moderator needs to run the **baseline** (days 1–3, E2) and **think-aloud** (days 9–10, E3) sessions, and to turn the notes into the pilot-gate numbers.

| File | What it is |
| --- | --- |
| `CONSENT.md` | Minimal-data consent, Vietnamese + English — **DRAFT, needs PO approval before the first session** |
| `SCREENER.md` | Recruitment questions and the participant groups to fill |
| `MODERATOR_SCRIPT.md` | Word-for-word session guide: the five tasks, "done when", neutral prompts, what to watch |
| `observation-template.csv` | The sheet the note-taker fills — one row per participant per task |
| `data/` | Filled sheets go here (`<round>-<participant>.csv`). **Not committed** (see `.gitignore`): they are personal research notes |
| `sample/` | A fictional example sheet used by the scoring test — not real participants |

**Score:** `npm run research:score` (default input `research/sessions/data/`) → `docs/RESEARCH_RESULTS.md`: the pilot gate (≥ 4 of 5 first-task participants pick a suitable place within 2:00 without opening Maps), baseline vs day-10 per task, why people switched to Google Maps, and the top confusions. Quotes are never copied into the committed results.

## Rules
- **Participant codes only** (`P01`…`P12`, operators `O01`…). Never write a name, phone number, email or account id in a sheet.
- One moderator reads the script; never help with *how* ("tap here"). If someone is stuck for 60 s, say "Take your time — what are you looking for?"; at 3:00 record `gave_up = y` and move on.
- **Suitable** is decided by the rule in the script, not by feel.
- A switch to Google Maps (or any other app) to look up a fact counts every time, with its reason code.
