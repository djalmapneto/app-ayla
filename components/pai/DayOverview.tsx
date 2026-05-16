"use client";

import type { Task, Completion } from "@/lib/types";
import { dailyKey } from "@/lib/periods";

export default function DayOverview({
  tasks,
  completions,
}: {
  tasks: Task[];
  completions: Completion[];
}) {
  const today = dailyKey();
  const dailies = tasks.filter((t) => t.period === "daily");
  const byTask = new Map<string, Completion>();
  for (const c of completions) {
    if (c.period_key === today) byTask.set(c.task_id, c);
  }

  return (
    <div className="bg-white rounded-2xl p-4 shadow-soft">
      <h3 className="font-bold text-brand-purple mb-2">📅 Dia de hoje</h3>
      <ul className="space-y-1">
        {dailies.map((t) => {
          const c = byTask.get(t.id);
          let icon = "⚪";
          let cls = "text-slate-400";
          if (c?.status === "approved") {
            icon = "✅";
            cls = "text-emerald-600 line-through";
          } else if (c?.status === "pending") {
            icon = "⏳";
            cls = "text-amber-600";
          } else if (c?.status === "rejected") {
            icon = "❌";
            cls = "text-red-500";
          }
          return (
            <li key={t.id} className={`flex items-center gap-2 text-sm ${cls}`}>
              <span>{icon}</span>
              <span>{t.icon}</span>
              <span className="flex-1">{t.label}</span>
              <span className="text-xs">+{t.xp}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
