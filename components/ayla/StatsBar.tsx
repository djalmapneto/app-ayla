"use client";

import type { PlayerStats } from "@/lib/types";

export default function StatsBar({ stats }: { stats: PlayerStats }) {
  return (
    <div className="grid grid-cols-3 gap-3 px-5 -mt-6 relative z-10">
      <Stat icon="⚡" label="XP" value={stats.total_xp} color="text-brand-purple" />
      <Stat icon="💰" label="Moedas" value={stats.coins} color="text-amber-500" />
      <Stat icon="🔥" label="Sequência" value={stats.streak} color="text-brand-red" />
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl py-3 px-2 text-center shadow-soft">
      <div className="text-2xl">{icon}</div>
      <div className={`text-xl font-bold ${color}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-slate-500">
        {label}
      </div>
    </div>
  );
}
