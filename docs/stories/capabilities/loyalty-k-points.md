# SB-LOY · Passport stamps and K Points

**Layer:** shared business · K Points PROPOSED · **Flows:** Flow 9 step 11, booking plan Phase 3 · **Code:** src/lib/passport/ · stamps from attendance (booking)

Real visits earn Passport stamps (built, via attendance). K Points — credits spent across partner places — is proposed and needs PO decisions.

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-9.16 · Buy K Points once and spend them at many partner places

```yaml
id: US-9.16
role: customer
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [9]
canvas: [Flow9-User-Stories]
rules: [BR-KPTS-01, BR-KPTS-02]
decisions: [PO 04/12/2026 (name), OD-03]
tests: []
manual_qa: none
production: none
```

**As a** customer, **I want** to buy K Points once and spend them at many partner places, **so that** I can try Pilates, spa, nails and more without paying each place.

Acceptance criteria:
- ⬜ not built — waits for the PO.
- Prices in KP are always large round numbers (“Lớp này 300 KP”, “Mua 3.000 KP”), never a single digit.
- Studios are paid per visit; needs K’s to collect payment (merchant of record).

_Source: Phase 3 · name decided 04/12/2026_
