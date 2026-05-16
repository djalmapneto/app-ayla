import { formatInTimeZone, toZonedTime } from "date-fns-tz";
import {
  startOfWeek,
  getISOWeek,
  getISOWeekYear,
  differenceInCalendarWeeks,
} from "date-fns";
import { env } from "@/lib/env";
import type { Period } from "@/lib/types";

const TZ = env.tz;
const BIWEEKLY_EPOCH = new Date("2026-01-05T00:00:00Z"); // segunda-feira ISO W2/2026

function nowInTz(): Date {
  return toZonedTime(new Date(), TZ);
}

export function dailyKey(date: Date = nowInTz()): string {
  return formatInTimeZone(date, TZ, "yyyy-MM-dd");
}

export function weeklyKey(date: Date = nowInTz()): string {
  const week = getISOWeek(date).toString().padStart(2, "0");
  const year = getISOWeekYear(date);
  return `${year}-W${week}`;
}

export function biweeklyKey(date: Date = nowInTz()): string {
  const monday = startOfWeek(date, { weekStartsOn: 1 });
  const weeks = differenceInCalendarWeeks(monday, BIWEEKLY_EPOCH, {
    weekStartsOn: 1,
  });
  const bw = Math.floor(weeks / 2);
  const year = getISOWeekYear(date);
  return `${year}-BW${bw.toString().padStart(2, "0")}`;
}

export function periodKeyFor(period: Period, date?: Date): string {
  switch (period) {
    case "daily":
      return dailyKey(date);
    case "weekly":
      return weeklyKey(date);
    case "biweekly":
      return biweeklyKey(date);
  }
}

export function todayDateString(): string {
  return dailyKey();
}

export function formatPretty(iso: string): string {
  return formatInTimeZone(new Date(iso), TZ, "dd/MM HH:mm");
}
