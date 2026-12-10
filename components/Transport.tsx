"use client";

import { useState } from "react";
import { nextDepartures } from "@/lib/busDepartures";
import { formatDayMonthPL } from "@/lib/format";
import { warsawDate } from "@/lib/localDate";
import { useVillageClock } from "./useVillageClock";
import {
  busDirections,
  busLine,
  busNotes,
  busCheckedOn,
  busGpsUrl,
  busSourceUrl,
  transportProvider,
  type BusDirection,
} from "@/data/transport";
import { SectionHeading } from "./ui/SectionHeading";

/** Renders one departure, styling the optional note suffix (e.g. "U", "SM"). */
function TimeChip({ value }: { value: string }) {
  const [time, note] = value.split(" ");
  return (
    <span className="relative text-center rounded-md bg-white/5 px-2.5 py-1 text-base font-medium tracking-wider text-gold-300 ring-1 ring-inset ring-white/10">
      {time}
      {note ? (
        <sup className="absolute right-1 top-1 text-[0.6rem] font-bold text-gold-400/80">
          {note}
        </sup>
      ) : null}
    </span>
  );
}

function DayGroup({ label, times }: { label: string; times: string[] }) {
  if (times.length === 0) return null;
  return (
    <div className="px-6 py-5">
      <p className="mb-2.5 text-xs font-extrabold uppercase tracking-[0.2em] text-cream/40">
        {label}
      </p>
      <div className="grid grid-cols-3 gap-2 font-mono sm:grid-cols-5">
        {times.map((t) => (
          <TimeChip key={t} value={t} />
        ))}
      </div>
    </div>
  );
}

function DirectionBoard({ direction }: { direction: BusDirection }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-pine-900/70 shadow-xl shadow-black/20 backdrop-blur">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
        <div className="min-w-0">
          <p className="font-serif text-lg font-semibold tracking-tight text-cream">
            🚏 Kierunek: {direction.to}
          </p>
          <p className="truncate text-xs text-cream/45">{direction.route}</p>
        </div>
        <span className="shrink-0 rounded-md bg-gold-400 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-pine-950">
          {busLine}
        </span>
      </div>

      <div className="divide-y divide-white/10">
        <DayGroup label="Dni powszednie (pon.–pt.)" times={direction.weekdays} />
        <DayGroup label="Soboty" times={direction.saturday} />
        <DayGroup label="Niedziele i święta" times={direction.sundayHoliday} />
      </div>
    </div>
  );
}

export function Transport() {
  const [direction, setDirection] = useState(busDirections[0]);
  const now = useVillageClock();
  const upcoming = now && nextDepartures(direction, now);
  return (
    <section
      id="transport"
      className="grain relative overflow-hidden bg-pine-950 py-16 sm:py-20 lg:py-24 text-cream"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(55% 45% at 85% 0%, rgba(227,174,53,0.07), transparent 70%), radial-gradient(50% 60% at 10% 100%, rgba(58,125,85,0.16), transparent 70%)",
        }}
      />

      <div className="relative site-container">
        <SectionHeading
          index="06"
          eyebrow="Komunikacja"
          icon="🚍"
          title={`Rozkład jazdy autobusów ${transportProvider}`}
          description={`Odjazdy linii ${busLine} z przystanku Izabelin. Rozkład sprawdzony ${busCheckedOn}`}
          tone="dark"
        />

        <div role="group" aria-label="Kierunek jazdy" className="mb-5 inline-flex gap-1 rounded-full bg-white/10 p-1">
          {busDirections.map((option) => (
            <button key={option.to} type="button" aria-pressed={option === direction}
              onClick={() => setDirection(option)}
              className={`min-h-11 rounded-full px-5 text-sm font-bold ${option === direction ? "bg-gold-300 text-pine-950" : "text-cream hover:bg-white/10"}`}>
              {option.to}
            </button>
          ))}
        </div>

        <div className="mb-5 rounded-2xl bg-pine-900 p-5 text-cream sm:p-6">
          <h3 className="mb-4 font-serif text-2xl font-semibold">Najbliższe odjazdy</h3>
          {upcoming && now && (
            <>
              <ul className="grid gap-3 sm:grid-cols-2">
                {upcoming.departures.map(({ date, time, note }) => (
                  <li key={date + time} className="rounded-xl bg-white/5 px-4 py-3">
                    <span className="mr-3 font-mono text-2xl font-bold text-gold-300">{time}</span>
                    <span className="text-sm">{date === warsawDate(now) ? "Dzisiaj" : "Jutro"}, {formatDayMonthPL(date)}</span>
                    {note.includes("M") && <p className="mt-1 font-semibold">Tylko do dworca w Mińsku Mazowieckim</p>}
                    {note.includes("S") && <p className="mt-1 text-sm text-cream/80">Tylko w dni nauki szkolnej</p>}
                  </li>
                ))}
              </ul>
              {upcoming.specialDate && (
                <p className="mt-3">Rozkład na {formatDayMonthPL(upcoming.specialDate)} sprawdź w{" "}
                  <a href="https://bags.com.pl/aktualnosci/" className="text-gold-300 underline">komunikatach BAGS</a>.
                </p>
              )}
            </>
          )}
          <p className="mt-4 text-sm text-cream/75">Godziny według rozkładu.{" "}
            <a href={busGpsUrl} className="text-gold-300 underline underline-offset-2">Śledź autobus na żywo</a>
          </p>
        </div>

        <details className="rounded-2xl border border-white/15">
          <summary className="cursor-pointer px-5 py-4 font-bold text-cream">Pełny rozkład · {direction.to}</summary>
          <DirectionBoard direction={direction} />
          {/* Legenda oznaczeń */}
          <dl className="space-y-1.5 p-5 text-sm text-cream/75">
            {busNotes.map((note) => (
              <div key={note.code} className="flex gap-2">
                <dt className="shrink-0 font-mono font-bold text-gold-300">
                  {note.code}
                </dt>
                <dd>– {note.description}</dd>
              </div>
            ))}
          </dl>
        </details>

        <p className="mt-5 text-sm text-cream/70">
          Kursy w Wigilię, Wielką Sobotę i sylwestra sprawdź w{" "}
          <a href="https://bags.com.pl/aktualnosci/" className="text-gold-300 underline underline-offset-2">
            komunikatach BAGS
          </a>.
        </p>

        <p className="mt-5 text-sm text-cream/45">
          Źródło:{" "}
          <a
            href={busSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-gold-300/90 underline underline-offset-2 hover:text-gold-300"
          >
            bags.com.pl
          </a>
        </p>
      </div>
    </section>
  );
}
