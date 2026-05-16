"use client";

import { useState } from "react";
import type { Reward, PlayerStats } from "@/lib/types";
import { redeemReward } from "@/lib/queries";

interface Props {
  rewards: Reward[];
  stats: PlayerStats;
  onAction: (msg: string) => void;
}

export default function RewardsTab({ rewards, stats, onAction }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Reward | null>(null);

  async function handleRedeem(reward: Reward) {
    setBusy(reward.id);
    try {
      await redeemReward(reward);
      onAction(`🎁 ${reward.label} resgatado!`);
    } catch (err) {
      onAction(
        err instanceof Error && err.message === "Moedas insuficientes"
          ? "Moedas insuficientes 💸"
          : "Ops, tente de novo",
      );
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  }

  return (
    <div className="px-5 pb-24">
      <div className="grid grid-cols-2 gap-3">
        {rewards.map((r) => {
          const can = stats.coins >= r.cost;
          return (
            <div
              key={r.id}
              className={`bg-white rounded-2xl p-3 shadow-soft text-center ${
                can ? "" : "opacity-60"
              }`}
            >
              <div className="text-4xl mb-1">{r.emoji}</div>
              <div className="font-bold text-sm leading-tight min-h-[2.5rem] flex items-center justify-center">
                {r.label}
              </div>
              <div className="text-amber-500 font-bold text-sm my-1">
                💰 {r.cost}
              </div>
              <button
                disabled={!can || busy === r.id}
                onClick={() => setConfirm(r)}
                className="w-full bg-brand-purple text-white text-xs font-bold py-2 rounded-xl disabled:bg-slate-300 disabled:cursor-not-allowed active:scale-95 transition"
              >
                {can ? "Resgatar" : `Faltam ${r.cost - stats.coins}`}
              </button>
            </div>
          );
        })}
      </div>

      {confirm && (
        <div
          className="fixed inset-0 bg-black/40 grid place-items-center z-50 p-6 animate-pop-in"
          onClick={() => setConfirm(null)}
        >
          <div
            className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-6xl text-center mb-2">{confirm.emoji}</div>
            <h3 className="text-xl font-bold text-center mb-1">
              Resgatar {confirm.label}?
            </h3>
            <p className="text-center text-slate-500 mb-4">
              Vai custar 💰 {confirm.cost} moedas
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirm(null)}
                className="flex-1 py-3 rounded-xl bg-slate-100 font-bold"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleRedeem(confirm)}
                disabled={busy === confirm.id}
                className="flex-1 py-3 rounded-xl bg-brand-purple text-white font-bold disabled:opacity-60"
              >
                {busy === confirm.id ? "..." : "Resgatar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
