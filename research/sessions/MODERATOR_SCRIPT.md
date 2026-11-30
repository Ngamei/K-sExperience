# Moderator script — baseline (E2) and think-aloud (E3)

25 minutes · the participant's own phone · production site (`main`) · one moderator + one note-taker (or one person doing both) · one row in the observation sheet per task.

## 0. Before (3 min)
1. Read `CONSENT.md` in their language; tick the boxes; write the code (`P07`) on the sheet.
2. "Please think aloud — say what you look at and what you expect. We are testing the app, not you."
3. Open the site in their browser. Do **not** sign them in. Start a timer per task when you finish reading the task.

**Neutral prompts only:** "What are you looking for now?" · "What do you expect to happen?" · "What would you do next if I weren't here?" — never "tap here", never confirm a guess. Stuck for 60 s → "Take your time — what are you looking for?". At **3:00** → `gave_up = y`, next task.

**Google Maps / other apps:** if they switch to any other app or site to look something up, let them — record `maps_switches + 1` and the reason code (ask "What did you want to check?" afterwards, not during).

## The "suitable" rule (decide with the sheet, not by feel)
A choice is **suitable** when all are true for the place they name: it is a real listed place in the app (`choice_venue_id`); it serves what the task asked for; its price is within the task budget **or** the app clearly said "price not recorded"; it is open at the task time **or** the app clearly said "hours not recorded"; and they can say how they would get there. Write the reason in `suitable_reason` when it is `n` (e.g. `over budget`, `closed`, `wrong dish`, `could not say how to get there`).

## Tasks

| # | `task` code | Say (English) | Nói (Tiếng Việt) | Done when they… |
| --- | --- | --- | --- | --- |
| 1 | `office-lunch` | "It is 12:00 on a weekday. You are at work near Bến Thành, you have about 50,000 đồng and 20 minutes. Choose where to eat." | "Bây giờ là 12 giờ trưa ngày thường. Bạn đang làm việc gần Bến Thành, có khoảng 50.000 đồng và 20 phút. Hãy chọn chỗ ăn." | name one specific place and how they would get there |
| 2 | `vegan` | "You are vegan and you avoid peanuts. Find something to eat for lunch." | "Bạn ăn thuần chay và tránh đậu phộng. Hãy tìm món ăn trưa." | pick a dish/place, or say clearly why they cannot |
| 3 | `tourist` | "It is your first week in Vietnam. Find a dish from Huế and a place in this city to try it." | "Đây là tuần đầu bạn ở Việt Nam. Hãy tìm một món từ Huế và một quán ở thành phố này để thử." | name a dish and a place |
| 4 | `near-me` | "Find something to eat near where you are right now." | "Hãy tìm món ăn gần chỗ bạn đang ở." | choose a place |
| 5 | `passport` | "Create an account or sign in, save two dishes, mark one as eaten, then find them in your Passport." | "Tạo tài khoản hoặc đăng nhập, lưu hai món, đánh dấu một món đã ăn, rồi tìm lại trong Hộ chiếu." | see both dishes in the Passport |

**Baseline round (`round = baseline`, days 1–3):** tasks 1–5.
**Think-aloud round (`round = day10`, days 9–10):** tasks 1, 3 and 4 with fresh details (change the place and budget: e.g. Thảo Điền, 70,000 đồng), then 2 minutes of open questions (`task = open`: write confusions and one quote).

### What to watch (write in `confusions`, short phrases separated by `;`)
- Task 1: do they trust the price and hours on the card? do they read "Confirm first"? do they leave for Google Maps — for which fact?
- Task 2: do they think "unknown — confirm first" means safe? do they understand an empty result and how to widen it?
- Task 3: do they find the way from the food map to "Find food near me"? do they read the "Reference image" caption?
- Task 4: do they find "Distance from"? do they expect the phone's location?
- Task 5: sign-up friction; do saved items appear; any language mix-up.

## Reason codes for `maps_reason` (`;`-separated, one per switch)
`price` · `hours` · `location` (where exactly / how to get there) · `photos` · `reviews` · `menu` · `other`

## After (2 min)
Thank them; give the gift; remind them of the 30-day deletion right and their code. Save the sheet as `research/sessions/data/<round>-<code>.csv` (e.g. `baseline-P07.csv`).
