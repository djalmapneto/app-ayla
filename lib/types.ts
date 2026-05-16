export type Period = "daily" | "weekly" | "biweekly";
export type CompletionStatus = "pending" | "approved" | "rejected";

export interface Task {
  id: string;
  label: string;
  icon: string;
  xp: number;
  period: Period;
  sort_order: number;
  active: boolean;
  requires_photo: boolean;
  created_at: string;
}

export interface Completion {
  id: string;
  task_id: string;
  completed_at: string;
  period_key: string;
  status: CompletionStatus;
  approved_at: string | null;
  photo_url: string | null;
  xp_awarded: number;
  coins_awarded: number;
}

export interface Reward {
  id: string;
  label: string;
  emoji: string;
  cost: number;
  category: "experience" | "item";
  sort_order: number;
  active: boolean;
}

export interface Redemption {
  id: string;
  reward_id: string;
  redeemed_at: string;
  coins_spent: number;
  status: "pending" | "delivered" | "cancelled";
  delivered_at: string | null;
}

export interface PlayerStats {
  id: number;
  total_xp: number;
  coins: number;
  streak: number;
  best_streak: number;
  last_complete_day: string | null;
  updated_at: string;
}

export interface Bonus {
  id: string;
  label: string;
  xp: number;
  awarded_at: string;
}

export interface Achievement {
  id: string;
  code: string;
  label: string;
  description: string;
  emoji: string;
  xp_bonus: number;
  sort_order: number;
}

export interface UnlockedAchievement {
  id: string;
  achievement_id: string;
  unlocked_at: string;
}

export interface SpecialDay {
  day: string;
  label: string;
  created_at: string;
}
