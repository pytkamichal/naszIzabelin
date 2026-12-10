"use client";

import { useState } from "react";
import { shiftDays, warsawDate } from "@/lib/localDate";
import { useVillageClock } from "./useVillageClock";
import { calendarEvents } from "@/data/calendar";
import { wasteCalendarEvents } from "@/data/waste";
import { notices } from "@/data/notices";
import { formatDayMonthPL, formatShortDatePL } from "@/lib/format";
import { SectionHeading } from "./ui/SectionHeading";
import { AddToCalendar } from "./AddToCalendar";

type View = "week" | "month" | "year";

const VIEWS: { id: View; label: string }[] = [
  { id: "week", label: "Tydzień" },
  { id: "month", label: "Miesiąc" },
  { id: "year", label: "Rok" },
];

// Wydarzenia wsi + terminy wywozu odpadów (harmonogram z data/waste.ts).
const sortedEvents = [...calendarEvents, ...wasteCalendarEvents].sort((a, b) =>
  a.date.localeCompare(b.date),
);
// Fallback dla pierwszego (serwerowego) renderu; po zamontowaniu używamy
// realnego „dziś", aby domyślny widok pokazywał bieżący okres.
const fallbackAnchor = sortedEvents[0]?.date ?? "2026-01-01";

const monthLabel = new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric", timeZone: "UTC" });

function shiftPeriod(start: string, view: View, step: number) {
  if (view === "week") return shiftDays(start, 7 * step);
  const date = new Date(start);
  if (view === "month") date.setUTCMonth(date.getUTCMonth() + step, 1);
  else date.setUTCFullYear(date.getUTCFullYear() + step, 0, 1);
  return date.toISOString().slice(0, 10);
}

export function CalendarBoard() {
  const [view, setView] = useState<View>("month");
  const [selection, setSelection] = useState<string | null>(null);
  const now = useVillageClock();
  const anchor = selection ?? (now ? warsawDate(now) : fallbackAnchor);
  const start = view === "month" ? anchor.slice(0, 7) + "-01" :
    view === "year" ? anchor.slice(0, 4) + "-01-01" : anchor;
  const end = shiftPeriod(start, view, 1);
  const visible = sortedEvents.filter(event => event.date >= start && event.date < end);
  const periodLabel = view === "year" ? start.slice(0, 4) :
    view === "month" ? monthLabel.format(new Date(start)) :
    `${formatShortDatePL(start)} – ${formatShortDatePL(shiftDays(end, -1))}`;

  return (
    <section id="kalendarz" className="bg-cream py-16 sm:py-20 lg:py-24">
      <div className="site-container">
        <SectionHeading
          index="04"
          eyebrow="Życie wsi"
          icon="📅"
          title="Kalendarz i tablica ogłoszeń"
        />

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Kalendarz */}
          <div className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-7 shadow-md shadow-pine-900/5">
            <div className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-serif text-2xl font-semibold tracking-tight text-pine-900">
                Wydarzenia
              </h3>
              <div
                role="tablist"
                aria-label="Zakres kalendarza"
                className="inline-flex rounded-full border border-ink/10 bg-sand p-1"
              >
                {VIEWS.map((v) => (
                  <button
                    key={v.id}
                    role="tab"
                    aria-selected={view === v.id}
                    onClick={() => setView(v.id)}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition ${
                      view === v.id
                        ? "bg-pine-900 text-cream shadow-sm"
                        : "text-ink/55 hover:text-ink"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3">
              <p aria-live="polite" className="font-semibold capitalize text-pine-900">{periodLabel}</p>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => setSelection(shiftPeriod(start, view, -1))}
                  className="min-h-11 rounded-lg px-2 text-sm font-bold text-pine-800 hover:bg-sand">← Poprzedni</button>
                <button type="button" onClick={() => setSelection(end)}
                  className="min-h-11 rounded-lg px-2 text-sm font-bold text-pine-800 hover:bg-sand">Następny →</button>
              </div>
            </div>

            <ul className="space-y-3">
              {visible.length === 0 ? (
                <li className="rounded-2xl bg-sand px-4 py-7 text-center text-sm text-ink/55">
                  Brak wydarzeń w wybranym zakresie.
                </li>
              ) : (
                visible.map((event) => (
                  <li
                    key={`${event.date}-${event.title}`}
                    className="flex items-center gap-4 rounded-2xl border border-ink/5 bg-cream p-3.5 transition hover:border-gold-500/40"
                  >
                    <div className="flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-xl bg-pine-900 py-2 text-cream">
                      <span className="font-serif text-xl font-semibold leading-none text-gold-300">
                        {Number(event.date.slice(-2))}
                      </span>
                      <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wide text-cream/70">
                        {formatDayMonthPL(event.date).split(" ")[1]?.slice(0, 3)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">
                        <span className="mr-1" aria-hidden>
                          {event.icon}
                        </span>
                        {event.title}
                      </p>
                      <p className="text-sm text-ink/55">
                        {formatDayMonthPL(event.date)}
                        {event.time ? ` · ${event.time}` : ""}
                      </p>
                    </div>
                  </li>
                ))
              )}
            </ul>

            <div className="mt-6 border-t border-ink/10 pt-5">
              <p className="mb-3 text-sm font-medium text-ink/65">
                Dodaj kalendarz wsi (wydarzenia + wywóz śmieci) do telefonu:
              </p>
              <AddToCalendar path="/kalendarz.ics" />
            </div>
          </div>

          {/* Tablica ogłoszeń */}
          <div
            id="aktualnosci"
            className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-7 shadow-md shadow-pine-900/5"
          >
            <h3 className="mb-6 font-serif text-2xl font-semibold tracking-tight text-pine-900">
              📌 Ogłoszenia
            </h3>
            <ul className="space-y-3">
              {notices.length === 0 ? (
                <li className="rounded-2xl bg-sand px-4 py-7 text-center text-sm text-ink/55">
                  Brak aktualnych ogłoszeń.
                </li>
              ) : (
                notices.map((notice) => (
                  <li
                    key={notice.date + notice.text}
                    className="rounded-2xl border border-ink/5 bg-cream p-4"
                  >
                    <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold-600">
                      {formatShortDatePL(notice.date)}
                    </p>
                    <p className="mt-1.5 leading-relaxed text-ink/80">
                      {notice.text}
                    </p>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
