"use client";

import { env } from "@/lib/env";
import type { PlayerStats } from "@/lib/types";
import { levelFromXp } from "@/lib/levels";

export default function Header({ stats }: { stats: PlayerStats }) {
  const lvl = levelFromXp(stats.total_xp);

  return (
    <header className="bg-brand-gradient text-white rounded-b-[2rem] px-5 pt-6 pb-5 shadow-soft">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-white/20 grid place-items-center text-4xl shadow-pop">
          {lvl.current.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white/80 text-xs uppercase tracking-widest">
            Nível {lvl.current.level} • {lvl.current.name}
          </p>
          <h1 className="text-2xl font-bold truncate">{env.childName}</h1>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-xs text-white/85 mb-1">
          <span>{stats.total_xp} XP</span>
          {lvl.next ? (
            <span>
              {lvl.next.minXp - stats.total_xp} XP para {lvl.next.name}{" "}
              {lvl.next.emoji}
            </span>
          ) : (
            <span>Nível máximo! 👑</span>
          )}
        </div>
        <div className="h-3 bg-white/25 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-gold rounded-full transition-all duration-500"
            style={{ width: `${lvl.progressPct}%` }}
          />
        </div>
      </div>
    </header>
  );
}
