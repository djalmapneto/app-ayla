"use client";

import { useState } from "react";
import { awardBonus } from "@/lib/queries";

export default function BonusForm({
  onAction,
}: {
  onAction: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [xp, setXp] = useState("10");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const num = parseInt(xp, 10);
    if (!label.trim() || !num || num <= 0) return;
    setBusy(true);
    try {
      await awardBonus(label.trim(), num);
      onAction(`🎁 +${num} XP de bônus!`);
      setLabel("");
      setXp("10");
      setOpen(false);
    } catch (e) {
      onAction("Ops");
      console.error(e);
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full bg-brand-pink/20 border-2 border-brand-pink/40 border-dashed text-brand-purple font-bold py-3 rounded-2xl active:scale-95 transition"
      >
        🎁 Dar bônus extra
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="bg-white rounded-2xl p-4 shadow-soft space-y-3"
    >
      <h3 className="font-bold text-brand-purple">Bônus do pai</h3>
      <input
        autoFocus
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Ex: ajudou a irmã sem pedir"
        className="w-full border-2 border-slate-200 rounded-xl px-3 py-2"
      />
      <div className="flex gap-2 items-center">
        <label className="text-sm text-slate-500">XP:</label>
        <input
          type="number"
          min={1}
          max={200}
          value={xp}
          onChange={(e) => setXp(e.target.value)}
          className="flex-1 border-2 border-slate-200 rounded-xl px-3 py-2 text-center font-bold"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex-1 py-2 rounded-xl bg-slate-100 font-bold"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={busy}
          className="flex-1 py-2 rounded-xl bg-brand-purple text-white font-bold disabled:opacity-60"
        >
          {busy ? "..." : "Dar bônus"}
        </button>
      </div>
    </form>
  );
}
