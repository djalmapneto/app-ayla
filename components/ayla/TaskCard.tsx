"use client";

import type { Task, Completion } from "@/lib/types";

interface Props {
  task: Task;
  completion?: Completion;
  onToggle: () => void;
  disabled?: boolean;
}

export default function TaskCard({ task, completion, onToggle, disabled }: Props) {
  const status = completion?.status;
  const isPending = status === "pending";
  const isApproved = status === "approved";
  const isRejected = status === "rejected";

  let stateLabel = "Marcar";
  let bg = "bg-white";
  let border = "border-transparent";
  let strike = "";

  if (isPending) {
    stateLabel = "⏳ aguardando pai";
    bg = "bg-amber-50";
    border = "border-amber-300";
  } else if (isApproved) {
    stateLabel = "✅ aprovado";
    bg = "bg-emerald-50";
    border = "border-emerald-300";
    strike = "line-through text-slate-400";
  } else if (isRejected) {
    stateLabel = "❌ tente de novo";
    bg = "bg-red-50";
    border = "border-red-300";
  }

  return (
    <button
      onClick={onToggle}
      disabled={disabled || isApproved}
      className={`w-full text-left ${bg} border-2 ${border} rounded-2xl p-4 flex items-center gap-3 shadow-soft active:scale-[0.98] transition disabled:opacity-90`}
    >
      <div className="w-12 h-12 rounded-xl bg-white grid place-items-center text-2xl shadow-soft shrink-0">
        {task.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className={`font-bold text-base leading-tight ${strike}`}>
          {task.label}
        </div>
        <div className="text-xs text-slate-500 mt-0.5">
          +{task.xp} XP • +{task.xp} 💰 • {stateLabel}
        </div>
      </div>
      <div className="shrink-0">
        {isApproved ? (
          <span className="text-2xl">✅</span>
        ) : isPending ? (
          <span className="text-2xl">⏳</span>
        ) : (
          <span className="w-7 h-7 rounded-full border-2 border-brand-purple/40 inline-block" />
        )}
      </div>
    </button>
  );
}
