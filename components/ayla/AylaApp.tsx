"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { getSupabase } from "@/lib/supabase/client";
import {
  fetchTasks,
  fetchCurrentCompletions,
  fetchPlayerStats,
  fetchRewards,
  fetchAchievements,
  fetchUnlocked,
} from "@/lib/queries";
import type {
  Task,
  Completion,
  PlayerStats,
  Reward,
  Achievement,
  UnlockedAchievement,
} from "@/lib/types";
import { dailyKey } from "@/lib/periods";
import Header from "./Header";
import StatsBar from "./StatsBar";
import ProgressRing from "./ProgressRing";
import TasksTab from "./TasksTab";
import RewardsTab from "./RewardsTab";
import ProgressTab from "./ProgressTab";
import Toast from "./Toast";

type Tab = "missions" | "rewards" | "progress";

export default function AylaApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [unlocked, setUnlocked] = useState<UnlockedAchievement[]>([]);
  const [tab, setTab] = useState<Tab>("missions");
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [t, c, s, r, a, u] = await Promise.all([
      fetchTasks(),
      fetchCurrentCompletions(),
      fetchPlayerStats(),
      fetchRewards(),
      fetchAchievements(),
      fetchUnlocked(),
    ]);
    setTasks(t);
    setCompletions(c);
    setStats(s);
    setRewards(r);
    setAchievements(a);
    setUnlocked(u);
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
      .channel("ayla-live")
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
        { event: "*", schema: "public", table: "unlocked_achievements" },
        () => refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "redemptions" },
        () => refresh(),
      )
      .subscribe();
    return () => {
      supa.removeChannel(channel);
    };
  }, [refresh]);

  const dailyProgress = useMemo(() => {
    const dailies = tasks.filter((t) => t.period === "daily");
    const key = dailyKey();
    const approved = completions.filter(
      (c) =>
        c.period_key === key &&
        c.status === "approved" &&
        dailies.some((t) => t.id === c.task_id),
    ).length;
    return { done: approved, total: dailies.length };
  }, [tasks, completions]);

  if (loading || !stats) {
    return (
      <main className="min-h-dvh grid place-items-center">
        <div className="text-brand-purple text-lg">Carregando...</div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh max-w-2xl mx-auto pb-8">
      <Header stats={stats} />
      <StatsBar stats={stats} />

      <div className="px-5 mt-4">
        <div className="bg-white rounded-2xl p-4 shadow-soft flex items-center gap-4">
          <ProgressRing
            done={dailyProgress.done}
            total={dailyProgress.total}
          />
          <div className="flex-1">
            <h2 className="font-bold text-brand-purple">Missões de hoje</h2>
            <p className="text-sm text-slate-500">
              {dailyProgress.done === dailyProgress.total
                ? "Tudo pronto! 🎉 +1 dia na sequência"
                : `Faltam ${dailyProgress.total - dailyProgress.done} tarefa(s)`}
            </p>
          </div>
        </div>
      </div>

      <nav className="px-5 mt-5 sticky top-0 z-20 backdrop-blur pt-2">
        <div className="bg-white rounded-2xl p-1 grid grid-cols-3 shadow-soft">
          <TabBtn
            active={tab === "missions"}
            onClick={() => setTab("missions")}
            label="Missões"
          />
          <TabBtn
            active={tab === "rewards"}
            onClick={() => setTab("rewards")}
            label="Prêmios"
          />
          <TabBtn
            active={tab === "progress"}
            onClick={() => setTab("progress")}
            label="Progresso"
          />
        </div>
      </nav>

      <div className="mt-5">
        {tab === "missions" && (
          <TasksTab
            tasks={tasks}
            completions={completions}
            onAction={setToast}
          />
        )}
        {tab === "rewards" && (
          <RewardsTab rewards={rewards} stats={stats} onAction={setToast} />
        )}
        {tab === "progress" && (
          <ProgressTab
            stats={stats}
            achievements={achievements}
            unlocked={unlocked}
          />
        )}
      </div>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </main>
  );
}

function TabBtn({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`py-2 rounded-xl font-bold transition ${
        active ? "bg-brand-purple text-white" : "text-slate-500"
      }`}
    >
      {label}
    </button>
  );
}

