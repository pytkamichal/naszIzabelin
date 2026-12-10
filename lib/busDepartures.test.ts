import { describe, expect, it } from "vitest";
import { busDirections } from "@/data/transport";
import { nextDepartures } from "./busDepartures";

describe("next B1 departures from Izabelin", () => {
  it.each([
    ["2026-12-10T06:08:00Z", ["7:08", "7:18"]], // Warsaw is one hour ahead
    ["2026-12-10T06:09:00Z", ["7:18", "8:03"]],
    ["2026-12-23T06:08:00Z", ["7:18", "8:03"]], // Christmas school break
    ["2027-02-01T06:08:00Z", ["7:18", "8:03"]], // Mazowieckie winter break
    ["2027-07-01T05:08:00Z", ["7:18", "8:03"]], // summer, Warsaw UTC+2
    ["2027-01-01T01:00:00Z", ["4:53", "16:13"]],
    ["2027-03-29T01:00:00Z", ["4:53", "16:13"]], // Easter Monday
    ["2027-05-27T01:00:00Z", ["4:53", "16:13"]], // Corpus Christi
  ])("selects the correct timetable at %s", (timestamp, expected) => {
    const { departures } = nextDepartures(busDirections[0], new Date(timestamp));
    expect(departures.map(d => d.time)).toEqual(expected);
  });

  it("continues into the next local day after the last departure", () => {
    const { departures } = nextDepartures(busDirections[1], new Date("2026-12-12T21:41:00+01:00"));
    expect(departures.map(d => [d.date, d.time])).toEqual([["2026-12-13", "8:20"], ["2026-12-13", "20:05"]]);
  });

  it.each(["2026-12-24", "2026-12-31", "2027-03-27"])("defers to BAGS on %s", date => {
    expect(nextDepartures(busDirections[0], new Date(date + "T08:00:00Z"))).toEqual({ departures: [], specialDate: date });
  });
});
