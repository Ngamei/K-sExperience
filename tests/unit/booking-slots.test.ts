import { describe, expect, it } from "vitest";
import { bookingIcs, dateLabel, freeCancelUntil, fromHcmcLocal, nextFreeTimes, offerOccurrences, sameHcmcDay, slotOf, takenAt, timeLabel, upcomingOccurrences, whenLabel } from "@/lib/booking/slots";
import { bookingErrorCode } from "@/lib/booking/api";

// Wed 2026-12-02 22:00 HCMC = 15:00 UTC
const NOW = new Date("2026-12-02T15:00:00Z");

describe("D189 booking slots (HCMC time, UTC+7)", () => {
  it("lists the next occurrences of a weekly slot in the coming 2 weeks", () => {
    const d = upcomingOccurrences("tue-18:00", NOW);
    expect(d.map((x) => x.toISOString())).toEqual(["2026-12-08T11:00:00.000Z", "2026-12-15T11:00:00.000Z"]);
    expect(d.every((x) => slotOf(x) === "tue-18:00")).toBe(true);
  });
  it("skips today's class once it has passed and honours the studio's cutoff", () => {
    // Wed 22:00 now: Wed 07:00 today is gone; Thu 07:00 is 9 h away
    expect(upcomingOccurrences("thu-07:00", NOW, 14, 0)[0].toISOString()).toBe("2026-12-03T00:00:00.000Z");
    expect(upcomingOccurrences("thu-07:00", NOW, 14, 10)[0].toISOString()).toBe("2026-12-10T00:00:00.000Z");
    expect(upcomingOccurrences("wed-07:00", NOW)[0].toISOString()).toBe("2026-12-09T00:00:00.000Z");
  });
  it("is independent of the device time zone and works across a month end", () => {
    const d = upcomingOccurrences("mon-06:00", new Date("2026-12-27T20:00:00Z")); // Mon 28 Dec 03:00 HCMC
    expect(d[0].toISOString()).toBe("2026-12-27T23:00:00.000Z"); // Mon 28 Dec 06:00 HCMC
    expect(dateLabel(d[0], "vi")).toBe("T2, 28/12");
    expect(dateLabel(d[1], "en")).toBe("Mon 4 Jan");
    expect(d).toHaveLength(2); // Mon 11 Jan 06:00 is beyond 14 days from now
  });
  it("rejects malformed slots", () => {
    expect(upcomingOccurrences("tuesday-18:00", NOW)).toEqual([]);
    expect(upcomingOccurrences("tue-25:00", NOW)).toEqual([]);
  });
  it("merges every slot of an offer, earliest first", () => {
    const d = offerOccurrences(["tue-18:00", "thu-07:00"], NOW, 7);
    expect(d.map(slotOf)).toEqual(["thu-07:00", "tue-18:00"]);
  });
  it("labels dates and times in HCMC time", () => {
    const at = new Date("2026-12-08T11:00:00Z");
    expect(timeLabel(at)).toBe("18:00");
    expect(whenLabel(at, new Date("2026-12-08T11:50:00Z"), "vi")).toBe("T3, 8/12 · 18:00–18:50");
    expect(whenLabel(at, null, "en")).toBe("Tue 8 Dec · 18:00");
    expect(freeCancelUntil(at, 12).toISOString()).toBe("2026-12-07T23:00:00.000Z");
    expect(sameHcmcDay(new Date("2026-12-08T17:30:00Z"), new Date("2026-12-08T16:59:00Z"))).toBe(false); // 00:30 vs 23:59
  });
  it("reads a datetime-local value as HCMC time", () => {
    expect(fromHcmcLocal("2026-12-10T18:00")?.toISOString()).toBe("2026-12-10T11:00:00.000Z");
    expect(fromHcmcLocal("")).toBeNull();
  });
  it("counts places taken and finds the next free times for a suggestion", () => {
    const taken = [{ offer_key: "k", slot_start: "2026-12-08T11:00:00Z", taken: 6 }, { offer_key: "k", slot_start: "2026-12-03T11:00:00Z", taken: 4 }, { offer_key: "other", slot_start: "2026-12-04T11:00:00Z", taken: 6 }];
    expect(takenAt(taken, "k", new Date("2026-12-08T11:00:00Z"))).toBe(6);
    const free = nextFreeTimes({ slots: ["tue-18:00", "thu-18:00", "fri-18:00"], spots: 6, party: 3, offerKey: "k", taken, except: new Date("2026-12-04T11:00:00Z"), now: NOW });
    // Thu 3 Dec has 2 left (< 3), Fri 4 Dec is the requested one, Tue 8 Dec is full → Thu 10, Fri 11, Tue 15
    expect(free.map((f) => [f.at.toISOString(), f.left])).toEqual([["2026-12-10T11:00:00.000Z", 6], ["2026-12-11T11:00:00.000Z", 6], ["2026-12-15T11:00:00.000Z", 6]]);
  });
  it("builds a valid .ics event with escaped text", () => {
    const ics = bookingIcs({ code: "KS-8F3K2", offer_title: "Reformer, nhóm nhỏ", establishment_name: "Studio; Thảo Điền", establishment_address: "3/38 Quốc Hương", slot_start: "2026-12-08T11:00:00Z", slot_end: "2026-12-08T11:50:00Z" }, NOW);
    expect(ics).toContain("BEGIN:VEVENT\r\n");
    expect(ics).toContain("DTSTART:20261208T110000Z");
    expect(ics).toContain("DTEND:20261208T115000Z");
    expect(ics).toContain("SUMMARY:Reformer\\, nhóm nhỏ · Studio\\; Thảo Điền");
    expect(ics).toContain("UID:KS-8F3K2@ks-experience");
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });
  it("maps refused calls to error codes", () => {
    expect(bookingErrorCode("booking_refused:full")).toBe("full");
    expect(bookingErrorCode("not_partner")).toBe("not_partner");
    expect(bookingErrorCode("boom")).toBe("unknown");
  });
});
