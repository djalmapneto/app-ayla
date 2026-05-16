-- Missoes da Ayla - schema inicial
-- Rodar no Supabase SQL Editor

create extension if not exists "pgcrypto";

-- ============ TAREFAS ============
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  icon text not null,
  xp int not null,
  period text not null check (period in ('daily','weekly','biweekly')),
  sort_order int not null default 0,
  active boolean not null default true,
  requires_photo boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============ COMPLETIONS ============
-- status: pending (Ayla marcou), approved (pai aprovou -> conta XP), rejected
create table if not exists public.completions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  completed_at timestamptz not null default now(),
  period_key text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  approved_at timestamptz,
  photo_url text,
  xp_awarded int not null default 0,
  coins_awarded int not null default 0,
  unique (task_id, period_key)
);

create index if not exists idx_completions_period on public.completions(period_key);
create index if not exists idx_completions_status on public.completions(status);

-- ============ PREMIOS ============
create table if not exists public.rewards (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  emoji text not null,
  cost int not null,
  category text not null check (category in ('experience','item')),
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.redemptions (
  id uuid primary key default gen_random_uuid(),
  reward_id uuid not null references public.rewards(id) on delete cascade,
  redeemed_at timestamptz not null default now(),
  coins_spent int not null,
  status text not null default 'pending' check (status in ('pending','delivered','cancelled')),
  delivered_at timestamptz
);

-- ============ PLAYER STATS ============
create table if not exists public.player_stats (
  id int primary key default 1,
  total_xp int not null default 0,
  coins int not null default 0,
  streak int not null default 0,
  best_streak int not null default 0,
  last_complete_day date,
  updated_at timestamptz not null default now(),
  constraint single_row check (id = 1)
);

-- ============ BONUS DO PAI ============
create table if not exists public.bonuses (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  xp int not null,
  awarded_at timestamptz not null default now()
);

-- ============ CONQUISTAS ============
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  label text not null,
  description text not null,
  emoji text not null,
  xp_bonus int not null default 0,
  sort_order int not null default 0
);

create table if not exists public.unlocked_achievements (
  id uuid primary key default gen_random_uuid(),
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique (achievement_id)
);

-- ============ DIAS ESPECIAIS (streak nao zera) ============
create table if not exists public.special_days (
  day date primary key,
  label text not null,
  created_at timestamptz not null default now()
);

-- ============ STORAGE: bucket para fotos de comprovacao ============
-- Criar manualmente no painel: Storage > Create bucket > nome 'proof-photos' > public

-- ============ RLS (acesso aberto - sem login no MVP) ============
-- Em producao real, recomendamos adicionar auth.
alter table public.tasks enable row level security;
alter table public.completions enable row level security;
alter table public.rewards enable row level security;
alter table public.redemptions enable row level security;
alter table public.player_stats enable row level security;
alter table public.bonuses enable row level security;
alter table public.achievements enable row level security;
alter table public.unlocked_achievements enable row level security;
alter table public.special_days enable row level security;

-- Grants para anon (Supabase ja concede para authenticated; reforcamos anon)
grant usage on schema public to anon;
grant select, insert, update, delete on all tables in schema public to anon;
alter default privileges in schema public
  grant select, insert, update, delete on tables to anon;

-- Policies abertas (anon pode tudo) - simplifica MVP sem auth
do $$
declare t text;
begin
  for t in select unnest(array['tasks','completions','rewards','redemptions','player_stats','bonuses','achievements','unlocked_achievements','special_days']) loop
    execute format('drop policy if exists "anon_all_%I" on public.%I', t, t);
    execute format('create policy "anon_all_%I" on public.%I for all to anon using (true) with check (true)', t, t);
  end loop;
end $$;

-- ============ REALTIME ============
-- Habilitar realtime nas tabelas que precisam de sync ao vivo
alter publication supabase_realtime add table public.completions;
alter publication supabase_realtime add table public.player_stats;
alter publication supabase_realtime add table public.redemptions;
alter publication supabase_realtime add table public.bonuses;
alter publication supabase_realtime add table public.unlocked_achievements;
alter publication supabase_realtime add table public.special_days;
