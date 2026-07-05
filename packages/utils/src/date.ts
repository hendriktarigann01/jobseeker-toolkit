/**
 * Pure date helpers — used by Notice Period Calculator.
 * No AI, no external date library dependency at this layer (keep it framework-agnostic);
 * apps can wrap these with date-fns/dayjs as needed.
 */

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function diffInDays(a: Date, b: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((a.getTime() - b.getTime()) / msPerDay);
}

export function toISODate(date: Date): string {
  return date.toISOString().split("T")[0]!;
}
