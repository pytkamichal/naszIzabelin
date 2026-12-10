"use client";

import { useVillageClock } from "./useVillageClock";
import { warsawDate } from "@/lib/localDate";
import { wasteEvents, wasteKindLabels, pszok, wastePutOutBy, type WasteKind } from "@/data/waste";
import { formatLongDatePL, formatWeekdayPL } from "@/lib/format";

const KINDS: WasteKind[] = ["bags", "pszok", "bulky"];

const pickupCopy = {
  bags: { title: "Wystaw worki", detail: `Przed posesję do godz. ${wastePutOutBy}.` },
  pszok: { title: "PSZOK w Moczydłach", detail: `Punkt czynny w godz. ${pszok.hours}.` },
  bulky: { title: "Wystaw gabaryty i tekstylia", detail: "Odbiór sprzed posesji." },
};

export function WasteNextPickup() {
  const now = useVillageClock();
  if (!now) return null;
  const today = warsawDate(now);

  const next = KINDS.map((kind) =>
    wasteEvents.find((e) => e.kind === kind && e.date >= today),
  ).filter((e): e is (typeof wasteEvents)[number] => e !== undefined);

  if (next.length === 0) return null;

  return (
    <div className="mb-10 grid gap-4 sm:grid-cols-3">
      {next.map(({ kind, date }) => {
        const { title, detail } = pickupCopy[kind];
        return (
          <div
            key={kind}
            className="rounded-3xl border-t-4 border border-ink/10 border-t-gold-400 bg-white p-5 shadow-sm"
          >
            <h3 className="font-serif text-xl font-semibold text-pine-900">{title}</h3>
            <p className="mt-2 flex items-center gap-2 font-serif text-xl font-semibold tracking-tight text-pine-900">
              <span aria-hidden>{wasteKindLabels[kind].icon}</span>
              {formatLongDatePL(date)}
            </p>
            <p className="text-sm capitalize text-ink/50">
              {formatWeekdayPL(date)}
            </p>
            <p className="mt-1.5 text-sm text-ink/70">{detail}</p>
          </div>
        );
      })}
    </div>
  );
}
