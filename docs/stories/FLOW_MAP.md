# Flow map · flows → capabilities → stories

Flows are **journeys** (how a person moves through the product, as drawn on the canvas). Capabilities are **what the product can do**. A flow is not merged or duplicated: it lists the capabilities and stories it uses. A new experience (nail salon, restaurant, pickleball…) reuses the same flows and differs only through its profile in `experiences/`.

Canvas: https://claude.ai/artifact/SsfxBBwUkStd5GAK4eTJG4 (Pilates page). Every flow board has a user-story board in front of it, `#artboard-FlowN-User-Stories`.

## Summary

| Flow | Journey | Version | Canvas flow board | Status | Capabilities used | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Join K’s and manage my business | v0.8 | `Flow-Register-Business` | ✅ | [SB-ONB](capabilities/onboarding.md), [PF-SEC](platform/access-audit-privacy.md) | US-1.1–US-1.7 (7) |
| 2 | Become Business ready and publish | v0.9 | `Flow-Manage-Business` | ✅ | [SB-PUB](capabilities/publishing.md) | US-2.1–US-2.7 (7) |
| 3 | Become a K’s Partner (optional) | v0.4 | `Flow-Ks-Partner` | ⬜ proposed | [SB-KYB](capabilities/partner-verification.md) | US-3.1–US-3.9 (9) |
| 4 | Edit my published page + transfer ownership | v0.3 | `Flow-Edit-Live-Page` | ✅ | [SB-ONB](capabilities/onboarding.md), [SB-KYB](capabilities/partner-verification.md), [SB-PUB](capabilities/publishing.md) | US-4.1–US-4.10 (10) |
| 5 | Ownership dispute | v0.1 | `Flow-Ownership-Dispute` | ✅ | [SB-DSP](capabilities/ownership-disputes.md) | US-5.1–US-5.5 (5) |
| 6 | Owner view and editing (D101) | v0.1 | `Flow-Owner-View` | ✅ | [SB-PUB](capabilities/publishing.md) | US-6.1–US-6.6 (6) |
| 7 | Team · owner invites managers (D102) | v1.0 | `Flow-Team` | ✅ | [SB-TEAM](capabilities/team.md) | US-7.1–US-7.6 (6) |
| 8 | Pilates classes, packages, schedule (D184) | 02/12/2026 | `Pilates-Flow-8` | ✅ | [EXP-PIL](experiences/pilates.md) | US-8.1–US-8.7 (7) |
| 9 | Booking, payments, promotion, K Points | 03/12 · 07/12/2026 | `Booking-Flow-9` | ✅ (K Points ⬜) | [SB-BOOK](capabilities/booking.md), [SB-PAY](capabilities/payments.md), [SB-PRO](capabilities/promotion.md), [SB-QA](capabilities/business-qa.md), [SB-LOY](capabilities/loyalty-k-points.md), [PF-SEC](platform/access-audit-privacy.md) | US-9.1–US-9.16 (16) |

## Story by story

| Story | Flow | Capability | Canvas boards | Requirement | Implemented |
| --- | --- | --- | --- | --- | --- |
| US-1.1 | 1 | [SB-ONB](capabilities/onboarding.md) | P1, P4 | approved | partial |
| US-1.2 | 1 | [SB-ONB](capabilities/onboarding.md) | P2 | approved | yes |
| US-1.3 | 1 | [SB-ONB](capabilities/onboarding.md) | P2 | approved | yes |
| US-1.4 | 1 | [SB-ONB](capabilities/onboarding.md) | A1, A2, A3, A8 | approved | yes |
| US-1.5 | 1 | [SB-ONB](capabilities/onboarding.md) | P1, O1 | approved | yes |
| US-1.6 | 1 | [SB-ONB](capabilities/onboarding.md) | P2 | approved | yes |
| US-1.7 | 1 | [PF-SEC](platform/access-audit-privacy.md) | — | approved | yes |
| US-2.1 | 2 | [SB-PUB](capabilities/publishing.md) | O2 | approved | yes |
| US-2.2 | 2 | [SB-PUB](capabilities/publishing.md) | O3, O3b | approved | yes |
| US-2.3 | 2 | [SB-PUB](capabilities/publishing.md) | O4 | approved | yes |
| US-2.4 | 2 | [SB-PUB](capabilities/publishing.md) | O2 | approved | yes |
| US-2.5 | 2 | [SB-PUB](capabilities/publishing.md) | O3, O3b | approved | yes |
| US-2.6 | 2 | [SB-PUB](capabilities/publishing.md) | O5, L2 | approved | yes |
| US-2.7 | 2 | [SB-PUB](capabilities/publishing.md) | L2, L7 | approved | yes |
| US-3.1 | 3 | [SB-KYB](capabilities/partner-verification.md) | P11, P9 | proposed | no |
| US-3.2 | 3 | [SB-KYB](capabilities/partner-verification.md) | P9 | proposed | no |
| US-3.3 | 3 | [SB-KYB](capabilities/partner-verification.md) | P9 | proposed | no |
| US-3.4 | 3 | [SB-KYB](capabilities/partner-verification.md) | A7 | proposed | no |
| US-3.5 | 3 | [SB-KYB](capabilities/partner-verification.md) | P9 | proposed | no |
| US-3.6 | 3 | [SB-KYB](capabilities/partner-verification.md) | P10 | proposed | no |
| US-3.7 | 3 | [SB-KYB](capabilities/partner-verification.md) | P10, L7 | proposed | no |
| US-3.8 | 3 | [SB-KYB](capabilities/partner-verification.md) | P10, L7 | proposed | no |
| US-3.9 | 3 | [SB-KYB](capabilities/partner-verification.md) | — | proposed | no |
| US-4.1 | 4 | [SB-PUB](capabilities/publishing.md) | O3, O3b | approved | yes |
| US-4.2 | 4 | [SB-PUB](capabilities/publishing.md) | O4 | approved | yes |
| US-4.3 | 4 | [SB-PUB](capabilities/publishing.md) | O3 | approved | yes |
| US-4.4 | 4 | [SB-PUB](capabilities/publishing.md) | P4 | approved | partial |
| US-4.5 | 4 | [SB-PUB](capabilities/publishing.md) | O5, L4, L6 | approved | yes |
| US-4.6 | 4 | [SB-PUB](capabilities/publishing.md) | P13 | approved | partial |
| US-4.7 | 4 | [SB-KYB](capabilities/partner-verification.md) | L7 | proposed | no |
| US-4.8 | 4 | [SB-PUB](capabilities/publishing.md) | A6 | approved | yes |
| US-4.9 | 4 | [SB-ONB](capabilities/onboarding.md) | P8, A5, A2, A3, P1 | approved | yes |
| US-4.10 | 4 | [SB-PUB](capabilities/publishing.md) | L4, L6 | approved | yes |
| US-5.1 | 5 | [SB-DSP](capabilities/ownership-disputes.md) | L2, P14, P3 | approved | yes |
| US-5.2 | 5 | [SB-DSP](capabilities/ownership-disputes.md) | P14 | approved | yes |
| US-5.3 | 5 | [SB-DSP](capabilities/ownership-disputes.md) | A4 | approved | yes |
| US-5.4 | 5 | [SB-DSP](capabilities/ownership-disputes.md) | P14, P3 | approved | yes |
| US-5.5 | 5 | [SB-DSP](capabilities/ownership-disputes.md) | — | approved | yes |
| US-6.1 | 6 | [SB-PUB](capabilities/publishing.md) | O1 | approved | yes |
| US-6.2 | 6 | [SB-PUB](capabilities/publishing.md) | O2 | approved | yes |
| US-6.3 | 6 | [SB-PUB](capabilities/publishing.md) | O3, O3b | approved | yes |
| US-6.4 | 6 | [SB-PUB](capabilities/publishing.md) | O3 | approved | yes |
| US-6.5 | 6 | [SB-PUB](capabilities/publishing.md) | O4, O5 | approved | yes |
| US-6.6 | 6 | [SB-PUB](capabilities/publishing.md) | O3b | approved | yes |
| US-7.1 | 7 | [SB-TEAM](capabilities/team.md) | T1 | approved | yes |
| US-7.2 | 7 | [SB-TEAM](capabilities/team.md) | T1, T2 | approved | yes |
| US-7.3 | 7 | [SB-TEAM](capabilities/team.md) | T3 | approved | yes |
| US-7.4 | 7 | [SB-TEAM](capabilities/team.md) | T4 | approved | yes |
| US-7.5 | 7 | [SB-TEAM](capabilities/team.md) | T5 | approved | yes |
| US-7.6 | 7 | [SB-TEAM](capabilities/team.md) | — | approved | yes |
| US-8.1 | 8 | [EXP-PIL](experiences/pilates.md) | O3c | approved | yes |
| US-8.2 | 8 | [EXP-PIL](experiences/pilates.md) | O3c | approved | yes |
| US-8.3 | 8 | [EXP-PIL](experiences/pilates.md) | O3c | approved | yes |
| US-8.4 | 8 | [EXP-PIL](experiences/pilates.md) | O3c | approved | partial |
| US-8.5 | 8 | [EXP-PIL](experiences/pilates.md) | O3c, O4 | approved | yes |
| US-8.6 | 8 | [EXP-PIL](experiences/pilates.md) | O3c | approved | yes |
| US-8.7 | 8 | [EXP-PIL](experiences/pilates.md) | L8, L8m | approved | yes |
| US-9.1 | 9 | [SB-BOOK](capabilities/booking.md) | B1 | approved | yes |
| US-9.2 | 9 | [SB-BOOK](capabilities/booking.md) | B1 | approved | yes |
| US-9.3 | 9 | [SB-BOOK](capabilities/booking.md) | B1 | approved | yes |
| US-9.4 | 9 | [SB-BOOK](capabilities/booking.md) | — | approved | yes |
| US-9.5 | 9 | [SB-BOOK](capabilities/booking.md) | B2 | approved | partial |
| US-9.6 | 9 | [SB-BOOK](capabilities/booking.md) | B1 | approved | yes |
| US-9.7 | 9 | [SB-PAY](capabilities/payments.md) | B1 | approved | yes |
| US-9.8 | 9 | [SB-PAY](capabilities/payments.md) | B2 | approved | partial |
| US-9.9 | 9 | [SB-BOOK](capabilities/booking.md) | B1 | approved | yes |
| US-9.10 | 9 | [SB-BOOK](capabilities/booking.md) | B2 | approved | yes |
| US-9.11 | 9 | [SB-BOOK](capabilities/booking.md) | B2 | approved | yes |
| US-9.12 | 9 | [PF-SEC](platform/access-audit-privacy.md) | — | approved | yes |
| US-9.13 | 9 | [SB-PRO](capabilities/promotion.md) | B3 | approved | partial |
| US-9.14 | 9 | [SB-PRO](capabilities/promotion.md) | B4 | approved | yes |
| US-9.15 | 9 | [SB-QA](capabilities/business-qa.md) | Q&A | approved | yes |
| US-9.16 | 9 | [SB-LOY](capabilities/loyalty-k-points.md) | — | proposed | no |

## Capabilities used by more than one flow

- **SB-PUB (publishing)** is used by Flows 2, 4 and 6. These are three journeys (first publish, editing a live page, the owner’s view) over one capability. The draft, preview, completeness and publish rules are written once (BR-PUB-01…09).
- **SB-ONB (onboarding)** is used by Flow 1 (joining) and Flow 4 (transfer T1–T6). A transfer reuses the invitation (BR-ACC-01).
- **SB-KYB (K’s Partner)** is used by Flow 3, and by Flow 4 steps 13–14 (US-4.7).
- **PF-SEC (access, audit, privacy)** sits under every flow. Its stories are US-1.7 and US-9.12, and its rules are BR-PLAT-04, BR-ACC-07 and BR-BOOK-13.

## Stories added after the canvas (D210)

These come from the ChatGPT review, not from a canvas flow. They are listed here so the map stays complete.

| Story | Capability | Related flows | Requirement |
| --- | --- | --- | --- |
| NOTIF-01 – NOTIF-03 | SB-NOT notifications | 2, 4, 5, 7, 9 | approved (built) |
| NOTIF-04 – NOTIF-06 | SB-NOT notifications | 1, 9 | proposed |
| PUB-HIST-01 | SB-PUB publishing | 4 | proposed |
| PIL-INST-01 | Pilates profile | 8 | proposed |
| NFR-* (9) | Platform foundation (every flow) | all | 7 approved, 2 proposed ([NON_FUNCTIONAL.md](NON_FUNCTIONAL.md)) |

## Other experiences

Nail salon and Restaurant pages on the canvas carry NS-/RS- story boards (102 stories, 08/12/2026). They are **aliases** of the US stories above, plus the differences recorded in [experiences/nail.md](experiences/nail.md) and [experiences/restaurant.md](experiences/restaurant.md). They are not separate requirements (DISC-08).
