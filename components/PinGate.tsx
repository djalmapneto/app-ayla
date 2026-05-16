"use client";

import { useEffect, useState } from "react";
import { env } from "@/lib/env";

const STORAGE_KEY = "ayla:pai-pin-ok";
const TTL_DAYS = 14;

function isUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return false;
  const ts = Number(raw);
  if (!ts) return false;
  return Date.now() - ts < TTL_DAYS * 24 * 60 * 60 * 1000;
}

export default function PinGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [checked, setChecked] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    setUnlocked(isUnlocked());
    setChecked(true);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pin === env.paiPin) {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
      setUnlocked(true);
    } else {
      setError(true);
      setPin("");
      setTimeout(() => setError(false), 600);
    }
  }

  function lock() {
    localStorage.removeItem(STORAGE_KEY);
    setUnlocked(false);
  }

  if (!checked) return null;
  if (unlocked) {
    return (
      <>
        {children}
        <button
          onClick={lock}
          className="fixed bottom-4 right-4 text-xs bg-white/80 backdrop-blur px-3 py-2 rounded-full shadow-soft text-slate-500"
        >
          🔒 Bloquear
        </button>
      </>
    );
  }

  return (
    <main className="min-h-dvh grid place-items-center p-6">
      <form
        onSubmit={submit}
        className={`bg-white rounded-3xl shadow-soft p-8 w-full max-w-sm ${
          error ? "animate-wiggle" : ""
        }`}
      >
        <div className="text-5xl text-center mb-3">👨‍👧</div>
        <h1 className="text-2xl font-bold text-center text-brand-purple mb-1">
          Área do Pai
        </h1>
        <p className="text-center text-slate-500 text-sm mb-5">
          Digite o PIN para acessar
        </p>
        <input
          type="password"
          inputMode="numeric"
          autoFocus
          pattern="[0-9]*"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          className={`w-full text-center text-2xl tracking-[0.5em] py-3 border-2 rounded-xl focus:outline-none focus:border-brand-purple ${
            error ? "border-red-400" : "border-slate-200"
          }`}
          placeholder="••••"
        />
        <button
          type="submit"
          className="mt-4 w-full bg-brand-purple text-white font-bold py-3 rounded-xl active:scale-95 transition"
        >
          Entrar
        </button>
        <a
          href="/"
          className="block text-center text-sm text-slate-500 mt-3"
        >
          ← Voltar para a Ayla
        </a>
      </form>
    </main>
  );
}
