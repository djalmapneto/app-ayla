"use client";

import type { PlayerStats, Achievement, UnlockedAchievement } from "@/lib/types";
import { LEVELS, levelFromXp } from "@/lib/levels";

interface Props {
  stats: PlayerStats;
  achievements: Achievement[];
  unlocked: UnlockedAchievement[];
}

export default function ProgressTab({ stats, achievements, unlocked }: Props) {
  const lvl = levelFromXp(stats.total_xp);
  const unlockedIds = new Set(unlocked.map((u) => u.achievement_id));

  return (
    <div className="px-5 pb-24 space-y-6">
      <section className="bg-white rounded-2xl p-4 shadow-soft">
        <h2 className="font-bold mb-3 text-brand-purple">🏆 Recordes</h2>
        <div className="grid grid-cols-2 gap-3 text-center">
          <div>
            <div className="text-2xl font-bold text-brand-red">
              {stats.best_streak}
            </div>
            <div className="text-xs text-slate-500">Maior sequência</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-brand-purple">
              {stats.total_xp}
            </div>
            <div className="text-xs text-slate-500">XP total</div>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl p-4 shadow-soft">
        <h2 className="font-bold mb-3 text-brand-purple">🗺️ Jornada</h2>
        <div className="space-y-2">
          {LEVELS.map((l) => {
            const reached = stats.total_xp >= l.minXp;
            const isCurrent = lvl.current.level === l.level;
            return (
              <div
                key={l.level}
                className={`flex items-center gap-3 p-2 rounded-xl ${
                  isCurrent
                    ? "bg-brand-purple/10 ring-2 ring-brand-purple/30"
                    : ""
                } ${reached ? "" : "opacity-40"}`}
              >
                <span className="text-2xl">{l.emoji}</span>
                <div className="flex-1">
                  <div className="font-bold text-sm">
                    Nível {l.level} • {l.name}
                  </div>
                  <div className="text-xs text-slate-500">{l.minXp} XP</div>
                </div>
                {reached && <span className="text-emerald-500">✓</span>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-2xl p-4 shadow-soft">
        <h2 className="font-bold mb-3 text-brand-purple">🎖️ Conquistas</h2>
        <div className="grid grid-cols-3 gap-2">
          {achievements.map((a) => {
            const got = unlockedIds.has(a.id);
            return (
              <div
                key={a.id}
                className={`text-center p-2 rounded-xl ${
                  got ? "bg-amber-50" : "bg-slate-50 opacity-50"
                }`}
                title={a.description}
              >
                <div className="text-3xl">{got ? a.emoji : "🔒"}</div>
                <div className="text-[10px] font-bold leading-tight mt-1">
                  {a.label}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
