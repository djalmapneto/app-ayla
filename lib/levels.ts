export interface Level {
  level: number;
  name: string;
  minXp: number;
  emoji: string;
}

export const LEVELS: Level[] = [
  { level: 1, name: "Aprendiz", minXp: 0, emoji: "🌱" },
  { level: 2, name: "Exploradora", minXp: 200, emoji: "🗺️" },
  { level: 3, name: "Aventureira", minXp: 500, emoji: "⚔️" },
  { level: 4, name: "Heroína", minXp: 1000, emoji: "🛡️" },
  { level: 5, name: "Campeã", minXp: 2000, emoji: "🏆" },
  { level: 6, name: "Lendária", minXp: 4000, emoji: "👑" },
  { level: 7, name: "Mestra Suprema", minXp: 7000, emoji: "💎" },
];

export interface LevelInfo {
  current: Level;
  next: Level | null;
  progressXp: number;
  neededXp: number;
  progressPct: number;
}

export function levelFromXp(totalXp: number): LevelInfo {
  let currentIdx = 0;
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (totalXp >= LEVELS[i].minXp) {
      currentIdx = i;
      break;
    }
  }
  const current = LEVELS[currentIdx];
  const next = LEVELS[currentIdx + 1] ?? null;
  const progressXp = totalXp - current.minXp;
  const neededXp = next ? next.minXp - current.minXp : 0;
  const progressPct = next ? Math.min(100, (progressXp / neededXp) * 100) : 100;
  return { current, next, progressXp, neededXp, progressPct };
}
