"use client";

import { useState } from "react";
import type { SpecialDay } from "@/lib/types";
import { toggleSpecialDay } from "@/lib/queries";
import { todayDateString } from "@/lib/periods";

export default function SpecialDayCard({
  specialDays,
  onAction,
}: {
  specialDays: SpecialDay[];
  onAction: (msg: string) => void;
}) {
  const today = todayDateString();
  const isToday = specialDays.some((d) => d.day === today);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      const added = await toggleSpecialDay(today, "Dia especial");
      onAction(added ? "🌴 Dia especial ativo" : "Dia normal");
    } catch (e) {
      onAction("Ops");
      console.error(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={`rounded-2xl p-4 shadow-soft flex items-center gap-3 ${
        isToday
          ? "bg-amber-100 border-2 border-amber-300"
          : "bg-white border-2 border-transparent"
      }`}
    >
      <div className="text-3xl">{isToday ? "🌴" : "📅"}</div>
      <div className="flex-1">
        <div className="font-bold">
          {isToday ? "Hoje é dia especial" : "Marcar hoje como especial"}
        </div>
        <div className="text-xs text-slate-500">
          {isToday
            ? "Sequência não zera mesmo sem completar diárias"
            : "Útil para viagens, feriados, doença"}
        </div>
      </div>
      <button
        onClick={toggle}
        disabled={busy}
        className={`px-3 py-2 rounded-xl text-sm font-bold ${
          isToday
            ? "bg-amber-500 text-white"
            : "bg-brand-purple text-white"
        } active:scale-95 transition disabled:opacity-60`}
      >
        {isToday ? "Desativar" : "Ativar"}
      </button>
    </div>
  );
}
