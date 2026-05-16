-- Seed inicial - rodar no SQL Editor depois da migration

-- ============ TAREFAS DIARIAS ============
insert into public.tasks (label, icon, xp, period, sort_order) values
  ('Arrumar a cama', '🛏️', 10, 'daily', 1),
  ('Apagar luzes do quarto', '💡', 5, 'daily', 2),
  ('Dormir até 20:30', '🌙', 15, 'daily', 3),
  ('Dever de casa', '📚', 20, 'daily', 4),
  ('Exercícios do Kumon', '🔢', 20, 'daily', 5),
  ('Ler 1 livro no app da escola', '📖', 15, 'daily', 6)
on conflict do nothing;

-- ============ TAREFAS SEMANAIS ============
insert into public.tasks (label, icon, xp, period, sort_order) values
  ('Organizar o quarto completo', '🧹', 40, 'weekly', 1),
  ('Arrumar mochila da escola', '🎒', 25, 'weekly', 2),
  ('Ajudar a cuidar do pet', '🐶', 30, 'weekly', 3),
  ('Ajudar a pôr/tirar a mesa', '🍽️', 20, 'weekly', 4)
on conflict do nothing;

-- ============ TAREFAS QUINZENAIS ============
insert into public.tasks (label, icon, xp, period, sort_order) values
  ('Nota boa na prova/trabalho', '📝', 80, 'biweekly', 1),
  ('Semana sem reclamação', '🌟', 100, 'biweekly', 2),
  ('Completar desafio especial', '💪', 120, 'biweekly', 3)
on conflict do nothing;

-- ============ PREMIOS ============
insert into public.rewards (label, emoji, cost, category, sort_order) values
  ('Sorvete especial', '🍦', 80, 'experience', 1),
  ('Sessão cinema', '🎬', 200, 'experience', 2),
  ('Dia de piscina', '🏊', 150, 'experience', 3),
  ('1h extra de tela', '🎮', 100, 'experience', 4),
  ('Livro novo', '📕', 250, 'item', 5),
  ('Brinquedo até R$50', '🧸', 400, 'item', 6),
  ('Roupa/acessório', '👗', 350, 'item', 7),
  ('Festa do pijama', '🎉', 500, 'experience', 8),
  ('Parque/passeio especial', '🎢', 600, 'experience', 9),
  ('SUPER PRÊMIO', '⭐', 1000, 'item', 10)
on conflict do nothing;

-- ============ CONQUISTAS ============
insert into public.achievements (code, label, description, emoji, xp_bonus, sort_order) values
  ('first_step', 'Primeiro Passo', 'Completou a primeira tarefa', '🐣', 5, 1),
  ('streak_3', 'Em ritmo', '3 dias seguidos com 100% das diárias', '🔥', 20, 2),
  ('streak_7', 'Uma semana inteira', '7 dias seguidos com 100% das diárias', '💥', 50, 3),
  ('streak_14', 'Quinzena perfeita', '14 dias seguidos com 100% das diárias', '⚡', 100, 4),
  ('streak_30', 'Mês lendário', '30 dias seguidos com 100% das diárias', '👑', 250, 5),
  ('reader_30', 'Leitora dedicada', 'Leu 30 livros no app da escola', '📚', 75, 6),
  ('kumon_master', 'Mestra do Kumon', 'Kumon completo por 14 dias seguidos', '🧠', 75, 7),
  ('first_reward', 'Primeira recompensa', 'Resgatou o primeiro prêmio', '🎁', 10, 8),
  ('big_spender', 'Sonho grande', 'Resgatou um prêmio de 500+ moedas', '💎', 50, 9),
  ('week_warrior', 'Guerreira da semana', 'Completou todas as tarefas semanais', '🏅', 30, 10)
on conflict (code) do nothing;

-- ============ PLAYER STATS (linha unica) ============
insert into public.player_stats (id, total_xp, coins, streak, best_streak) values
  (1, 0, 0, 0, 0)
on conflict (id) do nothing;
