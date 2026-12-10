import type { BusDirection } from "@/data/transport";
import { shiftDays, warsawDate } from "./localDate";

const clock = new Intl.DateTimeFormat("pl-PL", {
  timeZone: "Europe/Warsaw", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

const fixedHolidays = new Set(["01-01", "01-06", "05-01", "05-03", "08-15", "11-01", "11-11", "12-25", "12-26"]);

// Gregorian Easter (Oudin's computus). Related holidays are offsets in calendar days.
function easterSunday(year: number) {
  const century = Math.floor(year / 100);
  const cycle = year % 19;
  const epact = (century - Math.floor(century / 4) - Math.floor((8 * century + 13) / 25) + 19 * cycle + 15) % 30;
  const correction = epact === 29 || (epact === 28 && cycle > 10) ? 1 : 0;
  const fullMoon = epact - correction;
  const weekday = (year + Math.floor(year / 4) + fullMoon + 2 - century + Math.floor(century / 4)) % 7;
  return shiftDays(`${year}-03-28`, fullMoon - weekday);
}

// MEN dates for Mazowieckie: https://www.gov.pl/web/edukacja/kalendarz-roku-szkolnego
const winterBreaks = [
  ["2026-01-19", "2026-02-01"],
  ["2027-02-01", "2027-02-14"],
  ["2028-01-31", "2028-02-13"],
];

function schoolBreak(date: string, easter: string) {
  const year = date.slice(0, 4);
  const monthDay = date.slice(5);
  const christmasStart = new Date(year + "-12-22").getUTCDay() === 1 ? "12-22" : "12-23";
  const june21 = year + "-06-21";
  const lastFriday = shiftDays(june21, (5 - new Date(june21).getUTCDay() + 7) % 7);
  const lastSchoolDay = shiftDays(lastFriday, -1) === shiftDays(easter, 60) ? shiftDays(lastFriday, -2) : lastFriday;
  return monthDay >= christmasStart ||
    (date > lastSchoolDay && monthDay < "09-01") ||
    (monthDay === "09-01" && new Date(date).getUTCDay() === 5) ||
    (date >= shiftDays(easter, -3) && date <= shiftDays(easter, 2)) ||
    winterBreaks.some(([start, end]) => date >= start && date <= end);
}

export type Departure = { date: string; time: string; note: string };

export function nextDepartures(direction: BusDirection, now: Date) {
  const today = warsawDate(now);
  const currentTime = clock.format(now);
  const departures: Departure[] = [];

  for (const date of [today, shiftDays(today, 1)]) {
    const easter = easterSunday(Number(date.slice(0, 4)));
    const monthDay = date.slice(5);
    // BAGS publishes separate arrangements for these days.
    if (monthDay === "12-24" || monthDay === "12-31" || date === shiftDays(easter, -1)) {
      return { departures, specialDate: date };
    }
    const weekday = new Date(date).getUTCDay();
    const holiday = fixedHolidays.has(monthDay) || date === shiftDays(easter, 1) || date === shiftDays(easter, 60);
    const times = weekday === 0 || holiday ? direction.sundayHoliday : weekday === 6 ? direction.saturday : direction.weekdays;
    for (const entry of times) {
      const [time, note = ""] = entry.split(" ");
      if (date === today && time.padStart(5, "0") < currentTime) continue;
      if (note.includes("S") && schoolBreak(date, easter)) continue;
      departures.push({ date, time, note });
      if (departures.length === 2) return { departures, specialDate: null };
    }
  }
  return { departures, specialDate: null };
}
