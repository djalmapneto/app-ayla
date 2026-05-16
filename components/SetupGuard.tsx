"use client";

import { isSupabaseConfigured } from "@/lib/env";

export default function SetupGuard({ children }: { children: React.ReactNode }) {
  if (isSupabaseConfigured) return <>{children}</>;
  return (
    <main className="min-h-dvh grid place-items-center p-6">
      <div className="max-w-xl bg-white rounded-3xl shadow-soft p-8">
        <h1 className="text-3xl font-bold text-brand-purple mb-3">
          🚧 Configuração pendente
        </h1>
        <p className="mb-4">
          O Supabase ainda não está configurado. Copie{" "}
          <code className="bg-pink-50 px-2 py-1 rounded">.env.local.example</code>{" "}
          para <code className="bg-pink-50 px-2 py-1 rounded">.env.local</code> e
          preencha:
        </p>
        <ul className="list-disc list-inside space-y-1 mb-4 text-sm">
          <li>
            <code>NEXT_PUBLIC_SUPABASE_URL</code>
          </li>
          <li>
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>
          </li>
          <li>
            <code>NEXT_PUBLIC_PAI_PIN</code>
          </li>
        </ul>
        <p className="text-sm text-slate-600">
          Depois rode <code className="bg-pink-50 px-2 py-1 rounded">npm run dev</code>{" "}
          de novo. As instruções completas estão no <code>README.md</code>.
        </p>
      </div>
    </main>
  );
}
