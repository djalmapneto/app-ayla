"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { getSupabase } from "@/lib/supabase/client";
import {
  fetchTasks,
  fetchCurrentCompletions,
  fetchPlayerStats,
  fetchSpecialDays,
} from "@/lib/queries";
import type {
  Task,
  Completion,
  PlayerStats,
  SpecialDay,
} from "@/lib/types";
import { env } from "@/lib/env";
import { levelFromXp } from "@/lib/levels";
import PendingList from "./PendingList";
import DayOverview from "./DayOverview";
import BonusForm from "./BonusForm";
import SpecialDayCard from "./SpecialDayCard";
import RecentHistory from "./RecentHistory";
import Toast from "../ayla/Toast";

export default function PaiDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [specialDays, setSpecialDays] = useState<SpecialDay[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [t, c, s, sd] = await Promise.all([
      fetchTasks(),
      fetchCurrentCompletions(),
      fetchPlayerStats(),
      fetchSpecialDays(),
    ]);
    setTasks(t);
    setCompletions(c);
    setStats(s);
    setSpecialDays(sd);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh().catch((e) => {
      console.error(e);
      setLoading(false);
    });
  }, [refresh]);

  useEffect(() => {
    const supa = getSupabase();
    const channel = supa
      .channel("pai-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "completions" },
        () => refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "player_stats" },
        () => refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "special_days" },
        () => refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bonuses" },
        () => refresh(),
      )
      .subscribe();
    return () => {
      supa.removeChannel(channel);
    };
  }, [refresh]);

  const pendingRows = useMemo(() => {
    const tasksById = new Map(tasks.map((t) => [t.id, t]));
    return completions
      .filter((c) => c.status === "pending")
      .map((c) => ({ completion: c, task: tasksById.get(c.task_id)! }))
      .filter((r) => r.task)
      .sort((a, b) =>
        b.completion.completed_at.localeCompare(a.completion.completed_at),
      );
  }, [tasks, completions]);

  if (loading || !stats) {
    return (
      <main className="min-h-dvh grid place-items-center">
        <div className="text-brand-purple text-lg">Carregando...</div>
      </main>
    );
  }

  const lvl = levelFromXp(stats.total_xp);

  return (
    <main className="min-h-dvh max-w-[420px] mx-auto px-4 py-5 space-y-4">
      <header className="flex items-center gap-3">
        <a
          href="/"
          className="w-9 h-9 grid place-items-center bg-white rounded-xl shadow-soft text-lg"
        >
          ←
        </a>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-brand-purple">
            Painel do Pai
          </h1>
          <p className="text-xs text-slate-500">
            Acompanhe e aprove o progresso de {env.childName.split(" ")[0]}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-4 gap-2">
        <MiniStat icon={lvl.current.emoji} label="Nível" value={lvl.current.level} />
        <MiniStat icon="⚡" label="XP" value={stats.total_xp} />
        <MiniStat icon="💰" label="Moedas" value={stats.coins} />
        <MiniStat icon="🔥" label="Seq." value={stats.streak} />
      </div>

      <section>
        <h2 className="font-bold mb-2 flex items-center gap-2">
          ⏳ Aguardando aprovação
          {pendingRows.length > 0 && (
            <span className="bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full">
              {pendingRows.length}
            </span>
          )}
        </h2>
        <PendingList pending={pendingRows} onAction={setToast} />
      </section>

      <DayOverview tasks={tasks} completions={completions} />

      <BonusForm onAction={setToast} />

      <SpecialDayCard specialDays={specialDays} onAction={setToast} />

      <RecentHistory tasks={tasks} />

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </main>
  );
}

function MiniStat({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: number | string;
}) {
  return (
    <div className="bg-white rounded-xl py-2 text-center shadow-soft">
      <div className="text-lg leading-none">{icon}</div>
      <div className="text-base font-bold text-brand-purple leading-tight">
        {value}
      </div>
      <div className="text-[9px] uppercase tracking-wider text-slate-400">
        {label}
      </div>
    </div>
  );
}
