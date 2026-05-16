export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  paiPin: process.env.NEXT_PUBLIC_PAI_PIN ?? "1234",
  childName: process.env.NEXT_PUBLIC_CHILD_NAME ?? "Ayla",
  tz: process.env.NEXT_PUBLIC_TZ ?? "America/Manaus",
};

export const isSupabaseConfigured =
  env.supabaseUrl.startsWith("https://") &&
  env.supabaseAnonKey.length > 20 &&
  !env.supabaseUrl.includes("SEU-PROJETO");
