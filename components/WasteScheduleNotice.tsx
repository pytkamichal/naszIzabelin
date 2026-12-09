"use client";

import { useEffect, useRef } from "react";
import { wasteScheduleDownload } from "@/data/waste";

const seenKey = "izabelin:waste-schedule:2027:seen";
const expiresAt = Date.parse("2027-02-01T00:00:00+01:00");

export function WasteScheduleNotice() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const dialog = dialogRef.current;
      if (!dialog || Date.now() >= expiresAt) return;
      try {
        if (localStorage.getItem(seenKey)) return;
        dialog.showModal();
        localStorage.setItem(seenKey, "1");
      } catch {
        // The schedule is also linked from the waste section without storage.
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="waste-notice-title"
      aria-describedby="waste-notice-description"
      className="fixed inset-0 m-auto w-[min(28rem,calc(100%-2rem))] max-h-[90dvh] rounded-3xl border border-pine-800/15 bg-cream p-6 text-ink shadow-2xl backdrop:bg-black/50 sm:p-8"
    >
      <p className="text-sm font-bold text-pine-700">Izabelin · Rejon II</p>
      <h2 id="waste-notice-title" className="mt-2 font-serif text-3xl font-semibold leading-tight text-pine-900">
        Harmonogram odbioru odpadów na 2027 rok
      </h2>
      <p id="waste-notice-description" className="mt-3 text-sm leading-relaxed text-ink/75">
        Zapisz terminy odbioru worków, wielkogabarytów i tekstyliów oraz dni
        otwarcia PSZOK-u. Harmonogram znajdziesz też w sekcji „Wywóz śmieci”.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <a
          href={wasteScheduleDownload}
          download
          onClick={() => dialogRef.current?.close()}
          className="rounded-full bg-pine-800 px-5 py-3 text-sm font-bold text-cream hover:bg-pine-700"
        >
          Pobierz harmonogram (JPG)
        </a>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="rounded-full px-4 py-3 text-sm font-bold text-pine-800 hover:bg-pine-50"
        >
          Zamknij
        </button>
      </div>
    </dialog>
  );
}
