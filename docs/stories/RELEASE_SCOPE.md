# Release scope: proposal (OD-22)

**Status:** Claude Code's proposal for the PO, 08/12/2026 (D210). **Nothing here is decided.** Every story keeps
`priority: unset` and, unless built, `phase: unset` until Klairs decides OD-22. Then the decided values are written into
the stories and this page becomes the record.

**Phases**
- `released`: already on `main`, which is production.
- `mvp`: the next release, the Pilates booking pilot in District 1 – CBD and Thảo Điền.
- `phase-2`: after the pilot shows studios and customers use booking.
- `later`: needs a commercial decision, a paid service or a partner first.

**Priority** (within a phase): **Must** = the release is not useful without it · **Should** = important, can follow
within weeks · **Could** = nice to have.

## 1 · Built but not switched on: no code needed, only setup

| Story | What is missing | Proposed | Why | Decision |
| --- | --- | --- | --- | --- |
| US-9.5, US-9.8, NOTIF-02 | Booking e-mails and SePay auto-confirm are built; the PO's one-time setup is missing | mvp · Must | Studios miss requests without e-mail; manual payment checking does not scale | OD-05 |
| US-9.13 | Promotion is built but hidden | phase-2 · Could | Needs prices and K’s bank account; not needed to prove booking | OD-04 |

## 2 · Partly built: finish

| Story | What is missing | Proposed | Why | Decision |
| --- | --- | --- | --- | --- |
| US-8.4 | Packages are listed only; credits and validity are not tracked | phase-2 · Should | Needs the scheduling model and the package rules first | OD-07, OD-11 |
| US-1.1, US-4.4 | Phone verification by code | phase-2 · Should | Needs a Zalo / WhatsApp provider (paid) | OD-09, OD-17 |
| US-4.6 | Name/address alerts by e-mail | phase-2 · Could | The in-app notice works; the e-mail channel exists after OD-05 | OD-05 |
| NFR-I18N-01 | Check that every screen string has both languages | mvp · Should | Cheap test; catches untranslated screens before the pilot | STORY-09 |

## 3 · Not built

| Story | Proposed | Why | Decision |
| --- | --- | --- | --- |
| Scheduling Phases 0 + 1 (stable class IDs; backlog SCHED-01) | mvp · Must | Renaming a class silently breaks its booking settings (DISC-04); invisible to customers | OD-11 |
| Booking edge cases (ChatGPT, STORY-04): studio cancels one session, customer reschedules, duplicate transfer, payment timeout | mvp · Must for “studio cancels one session” and “payment timeout”; phase-2 for the rest | A pilot studio will cancel a class in the first weeks | OD-10 |
| NOTIF-06 · tell customers when their session changes | mvp · Must | Goes with “studio cancels one session” | OD-10, OD-11 |
| NFR-A11Y-01, NFR-PERF-01 · measure first | mvp · Should (measure) · phase-2 (gate) | Measuring is free; a gate before measuring would only guess | OD-23 |
| PUB-HIST-01 · owner sees history and restores | phase-2 · Should | The data exists; Admin already restores for them | — |
| PIL-INST-01 · instructors on the studio page | phase-2 · Should | Customers choose Pilates by instructor; the design must fit resources (OD-11) | OD-11 |
| NOTIF-04 · notification settings page | phase-2 · Could | Only one switch is needed while e-mail is the only extra channel | — |
| NOTIF-05 · Zalo / WhatsApp | later | Paid provider, template approval | OD-17 |
| US-3.1–3.9, US-4.7 · K’s Partner | later | Commercial model, prices and lookup provider undecided | OD-01, OD-02 |
| US-9.16 · K Points | later | Settlement model undecided; ChatGPT and Claude agree to keep it out of the booking MVP | OD-03 |
| Nail and pickleball booking | later | Need the time-based capacity model (scheduling Phase 4) | OD-11 |

## What the PO needs to decide

1. Is the next release the Pilates booking pilot? If not, what is it?
2. Accept, move or drop each row above (OD-22).
3. The decisions each row depends on, most urgent first: OD-05, OD-11, OD-10, OD-06.
