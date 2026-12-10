const dateFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit",
});

export function warsawDate(now: Date) {
  return dateFormat.format(now);
}

// Calendar-day arithmetic in UTC keeps the result independent of DST.
export function shiftDays(iso: string, days: number) {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
