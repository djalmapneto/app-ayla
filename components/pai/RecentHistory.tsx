"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { formatPretty } from "@/lib/periods";
import type { Task, Bonus } from "@/lib/types";

interface Row {
  kind: "task" | "bonus";
  when: string;
  label: string;
  icon: string;
  xp: number;
}

export default function RecentHistory({ tasks }: { tasks: Task[] }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supa = getSupabase();
    async function load() {
      const since = new Date();
      since.setDate(since.getDate() - 7);

      const [{ data: comps }, { data: bons }] = await Promise.all([
        supa
          .from("completions")
          .select("approved_at,xp_awarded,task_id")
          .eq("status", "approved")
          .gte("approved_at", since.toISOString())
          .order("approved_at", { ascending: false })
          .limit(30),
        supa
          .from("bonuses")
          .select("*")
          .gte("awarded_at", since.toISOString())
          .order("awarded_at", { ascending: false })
          .limit(30),
      ]);

      const tasksById = new Map(tasks.map((t) => [t.id, t]));
      const taskRows: Row[] = (comps ?? []).map((c) => {
        const t = tasksById.get(c.task_id as string);
        return {
          kind: "task" as const,
          when: c.approved_at as string,
          label: t?.label ?? "Tarefa",
          icon: t?.icon ?? "✅",
          xp: c.xp_awarded as number,
        };
      });
      const bonusRows: Row[] = (bons as Bonus[] | null ?? []).map((b) => ({
        kind: "bonus" as const,
        when: b.awarded_at,
        label: b.label,
        icon: "🎁",
        xp: b.xp,
      }));
      const merged = [...taskRows, ...bonusRows].sort((a, b) =>
        b.when.localeCompare(a.when),
      );
      setRows(merged.slice(0, 20));
      setLoading(false);
    }
    load().catch(console.error);
  }, [tasks]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-4 shadow-soft text-sm text-slate-400">
        Carregando histórico...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-4 shadow-soft">
      <h3 className="font-bold text-brand-purple mb-2">
        📜 Últimos 7 dias
      </h3>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">Nada por aqui ainda.</p>
      ) : (
        <ul className="space-y-1.5">
          {rows.map((r, i) => (
            <li
              key={i}
              className="flex items-center gap-2 text-sm border-b border-slate-100 pb-1.5 last:border-0"
            >
              <span className="text-lg">{r.icon}</span>
              <span className="flex-1 truncate">{r.label}</span>
              <span className="text-amber-500 font-bold text-xs">
                +{r.xp}
              </span>
              <span className="text-[10px] text-slate-400 w-16 text-right">
                {formatPretty(r.when)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
