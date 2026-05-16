"use client";

import { getSupabase } from "@/lib/supabase/client";
import {
  dailyKey,
  weeklyKey,
  biweeklyKey,
  periodKeyFor,
  todayDateString,
} from "@/lib/periods";
import type {
  Task,
  Completion,
  PlayerStats,
  Reward,
  Bonus,
  Achievement,
  UnlockedAchievement,
  SpecialDay,
} from "@/lib/types";

export async function fetchTasks(): Promise<Task[]> {
  const supa = getSupabase();
  const { data, error } = await supa
    .from("tasks")
    .select("*")
    .eq("active", true)
    .order("period")
    .order("sort_order");
  if (error) throw error;
  return data as Task[];
}

export async function fetchCurrentCompletions(): Promise<Completion[]> {
  const supa = getSupabase();
  const keys = [dailyKey(), weeklyKey(), biweeklyKey()];
  const { data, error } = await supa
    .from("completions")
    .select("*")
    .in("period_key", keys);
  if (error) throw error;
  return data as Completion[];
}

export async function fetchPlayerStats(): Promise<PlayerStats> {
  const supa = getSupabase();
  const { data, error } = await supa
    .from("player_stats")
    .select("*")
    .eq("id", 1)
    .single();
  if (error) throw error;
  return data as PlayerStats;
}

export async function fetchRewards(): Promise<Reward[]> {
  const supa = getSupabase();
  const { data, error } = await supa
    .from("rewards")
    .select("*")
    .eq("active", true)
    .order("sort_order");
  if (error) throw error;
  return data as Reward[];
}

export async function fetchAchievements(): Promise<Achievement[]> {
  const supa = getSupabase();
  const { data, error } = await supa
    .from("achievements")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return data as Achievement[];
}

export async function fetchUnlocked(): Promise<UnlockedAchievement[]> {
  const supa = getSupabase();
  const { data, error } = await supa
    .from("unlocked_achievements")
    .select("*");
  if (error) throw error;
  return data as UnlockedAchievement[];
}

export async function fetchBonusesSince(isoDate: string): Promise<Bonus[]> {
  const supa = getSupabase();
  const { data, error } = await supa
    .from("bonuses")
    .select("*")
    .gte("awarded_at", isoDate)
    .order("awarded_at", { ascending: false });
  if (error) throw error;
  return data as Bonus[];
}

export async function fetchSpecialDays(): Promise<SpecialDay[]> {
  const supa = getSupabase();
  const { data, error } = await supa.from("special_days").select("*");
  if (error) throw error;
  return data as SpecialDay[];
}

// ============ MUTATIONS ============

export async function markTaskAsPending(task: Task): Promise<Completion> {
  const supa = getSupabase();
  const key = periodKeyFor(task.period);
  const { data, error } = await supa
    .from("completions")
    .insert({
      task_id: task.id,
      period_key: key,
      status: "pending",
      xp_awarded: 0,
      coins_awarded: 0,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as Completion;
}

export async function unmarkPending(completionId: string): Promise<void> {
  const supa = getSupabase();
  const { error } = await supa
    .from("completions")
    .delete()
    .eq("id", completionId)
    .eq("status", "pending");
  if (error) throw error;
}

export async function approveCompletion(
  completion: Completion,
  task: Task,
): Promise<void> {
  const supa = getSupabase();
  const { error: updErr } = await supa
    .from("completions")
    .update({
      status: "approved",
      approved_at: new Date().toISOString(),
      xp_awarded: task.xp,
      coins_awarded: task.xp,
    })
    .eq("id", completion.id);
  if (updErr) throw updErr;

  await incrementStats(task.xp, task.xp);
  await maybeUpdateStreak();
}

export async function rejectCompletion(completionId: string): Promise<void> {
  const supa = getSupabase();
  const { error } = await supa
    .from("completions")
    .update({ status: "rejected" })
    .eq("id", completionId);
  if (error) throw error;
}

export async function awardBonus(label: string, xp: number): Promise<void> {
  const supa = getSupabase();
  const { error } = await supa.from("bonuses").insert({ label, xp });
  if (error) throw error;
  await incrementStats(xp, xp);
}

export async function redeemReward(reward: Reward): Promise<void> {
  const supa = getSupabase();
  const stats = await fetchPlayerStats();
  if (stats.coins < reward.cost) {
    throw new Error("Moedas insuficientes");
  }
  const { error: insErr } = await supa.from("redemptions").insert({
    reward_id: reward.id,
    coins_spent: reward.cost,
  });
  if (insErr) throw insErr;
  await incrementStats(0, -reward.cost);
}

export async function toggleSpecialDay(
  day: string,
  label: string,
): Promise<boolean> {
  const supa = getSupabase();
  const { data: existing } = await supa
    .from("special_days")
    .select("day")
    .eq("day", day)
    .maybeSingle();
  if (existing) {
    const { error } = await supa.from("special_days").delete().eq("day", day);
    if (error) throw error;
    return false;
  }
  const { error } = await supa.from("special_days").insert({ day, label });
  if (error) throw error;
  return true;
}

async function incrementStats(
  xpDelta: number,
  coinsDelta: number,
): Promise<void> {
  const supa = getSupabase();
  const current = await fetchPlayerStats();
  const { error } = await supa
    .from("player_stats")
    .update({
      total_xp: current.total_xp + xpDelta,
      coins: current.coins + coinsDelta,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
  if (error) throw error;
}

async function maybeUpdateStreak(): Promise<void> {
  const supa = getSupabase();
  const today = todayDateString();
  const tasks = await fetchTasks();
  const dailies = tasks.filter((t) => t.period === "daily");
  if (dailies.length === 0) return;

  const { data: todayApproved } = await supa
    .from("completions")
    .select("task_id")
    .eq("period_key", today)
    .eq("status", "approved");

  const approvedIds = new Set((todayApproved ?? []).map((c) => c.task_id));
  const allDone = dailies.every((d) => approvedIds.has(d.id));
  if (!allDone) return;

  const stats = await fetchPlayerStats();
  if (stats.last_complete_day === today) return;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = dailyKey(yesterday);

  const { data: specials } = await supa
    .from("special_days")
    .select("day")
    .in("day", [yKey]);
  const wasSpecialYesterday = (specials ?? []).length > 0;

  const continuing =
    stats.last_complete_day === yKey || wasSpecialYesterday;
  const nextStreak = continuing ? stats.streak + 1 : 1;
  const bestStreak = Math.max(stats.best_streak, nextStreak);

  await supa
    .from("player_stats")
    .update({
      streak: nextStreak,
      best_streak: bestStreak,
      last_complete_day: today,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
}
