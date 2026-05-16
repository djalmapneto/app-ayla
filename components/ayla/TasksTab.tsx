"use client";

import { useMemo, useState } from "react";
import type { Task, Completion, Period } from "@/lib/types";
import { periodKeyFor } from "@/lib/periods";
import { markTaskAsPending, unmarkPending } from "@/lib/queries";
import TaskCard from "./TaskCard";

interface Props {
  tasks: Task[];
  completions: Completion[];
  onAction: (msg: string) => void;
}

const SECTIONS: { period: Period; title: string; color: string }[] = [
  { period: "daily", title: "Diárias", color: "text-brand-red" },
  { period: "weekly", title: "Semanais", color: "text-brand-teal" },
  { period: "biweekly", title: "Quinzenais", color: "text-brand-lilac" },
];

export default function TasksTab({ tasks, completions, onAction }: Props) {
  const [busy, setBusy] = useState<string | null>(null);

  const compByTaskPeriod = useMemo(() => {
    const map = new Map<string, Completion>();
    for (const c of completions) {
      map.set(`${c.task_id}::${c.period_key}`, c);
    }
    return map;
  }, [completions]);

  function compFor(task: Task): Completion | undefined {
    return compByTaskPeriod.get(`${task.id}::${periodKeyFor(task.period)}`);
  }

  async function handleToggle(task: Task) {
    const existing = compFor(task);
    if (existing?.status === "approved") return;
    setBusy(task.id);
    try {
      if (existing) {
        await unmarkPending(existing.id);
        onAction("Desmarcou");
      } else {
        await markTaskAsPending(task);
        onAction(`+${task.xp} XP aguardando aprovação ⏳`);
      }
    } catch (err) {
      onAction("Ops, tente de novo");
      console.error(err);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6 px-5 pb-24">
      {SECTIONS.map((sec) => {
        const list = tasks.filter((t) => t.period === sec.period);
        if (list.length === 0) return null;
        const approved = list.filter(
          (t) => compFor(t)?.status === "approved",
        ).length;
        return (
          <section key={sec.period}>
            <div className="flex items-baseline justify-between mb-2">
              <h2 className={`text-lg font-bold ${sec.color}`}>{sec.title}</h2>
              <span className="text-sm text-slate-500">
                {approved}/{list.length}
              </span>
            </div>
            <div className="space-y-2">
              {list.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  completion={compFor(t)}
                  onToggle={() => handleToggle(t)}
                  disabled={busy === t.id}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
