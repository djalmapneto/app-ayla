"use client";

import { useState } from "react";
import type { Task, Completion } from "@/lib/types";
import { approveCompletion, rejectCompletion } from "@/lib/queries";
import { formatPretty } from "@/lib/periods";

interface Props {
  pending: { completion: Completion; task: Task }[];
  onAction: (msg: string) => void;
}

export default function PendingList({ pending, onAction }: Props) {
  const [busy, setBusy] = useState<string | null>(null);

  if (pending.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-soft text-center text-slate-500">
        Nada pendente por enquanto ✨
      </div>
    );
  }

  async function handleApprove(c: Completion, t: Task) {
    setBusy(c.id);
    try {
      await approveCompletion(c, t);
      onAction(`✅ +${t.xp} XP / +${t.xp} 💰`);
    } catch (e) {
      onAction("Ops");
      console.error(e);
    } finally {
      setBusy(null);
    }
  }

  async function handleReject(c: Completion) {
    setBusy(c.id);
    try {
      await rejectCompletion(c.id);
      onAction("Rejeitado");
    } catch (e) {
      onAction("Ops");
      console.error(e);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-2">
      {pending.map(({ completion, task }) => (
        <div
          key={completion.id}
          className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 flex items-center gap-3 shadow-soft"
        >
          <div className="w-10 h-10 bg-white rounded-xl grid place-items-center text-xl shrink-0">
            {task.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm leading-tight truncate">
              {task.label}
            </div>
            <div className="text-[11px] text-slate-500">
              +{task.xp} XP • {formatPretty(completion.completed_at)}
            </div>
          </div>
          <button
            onClick={() => handleReject(completion)}
            disabled={busy === completion.id}
            className="w-9 h-9 rounded-full bg-red-100 text-red-600 text-lg active:scale-90 transition"
            aria-label="Rejeitar"
          >
            ✕
          </button>
          <button
            onClick={() => handleApprove(completion, task)}
            disabled={busy === completion.id}
            className="w-9 h-9 rounded-full bg-emerald-500 text-white text-lg active:scale-90 transition"
            aria-label="Aprovar"
          >
            ✓
          </button>
        </div>
      ))}
    </div>
  );
}
