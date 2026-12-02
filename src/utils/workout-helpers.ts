import {
  DailyWorkout,
  PreviousRunSession,
  PreviousStrengthSession,
} from '@/types/workout';
import { calculatePace, formatShortWeekdayDate } from '@/utils/date-helpers';

/**
 * Checks whether a DailyWorkout has at least one logged exercise or run.
 */
export function hasLoggedActivities(workout: DailyWorkout): boolean {
  return (
    (workout.exercises && workout.exercises.length > 0) ||
    (workout.runs && workout.runs.length > 0)
  );
}

function matchesCategory(
  itemCategoryId: string,
  itemCategoryName: string,
  targetCategoryId: string,
  targetCategoryName?: string
): boolean {
  if (itemCategoryId === targetCategoryId) return true;
  if (targetCategoryName) {
    return (
      itemCategoryName.trim().toLowerCase() === targetCategoryName.trim().toLowerCase()
    );
  }
  return false;
}

/**
 * Finds the most recent strength session for a category strictly before `beforeDate`.
 */
export function getPreviousStrengthSession(
  workouts: DailyWorkout[],
  categoryId: string,
  categoryName?: string,
  beforeDate?: string
): PreviousStrengthSession | null {
  const sorted = [...workouts].sort((a, b) => b.date.localeCompare(a.date));

  for (const w of sorted) {
    if (beforeDate && w.date >= beforeDate) continue;
    const match = w.exercises?.find((e) =>
      matchesCategory(e.categoryId, e.categoryName, categoryId, categoryName)
    );
    if (match && match.sets && match.sets.length > 0) {
      return {
        date: w.date,
        workoutTitle: w.title,
        weightUnit: match.weightUnit,
        sets: match.sets,
      };
    }
  }
  return null;
}

/**
 * Finds the most recent run session for a category strictly before `beforeDate`.
 */
export function getPreviousRunSession(
  workouts: DailyWorkout[],
  categoryId: string,
  categoryName?: string,
  beforeDate?: string
): PreviousRunSession | null {
  const sorted = [...workouts].sort((a, b) => b.date.localeCompare(a.date));

  for (const w of sorted) {
    if (beforeDate && w.date >= beforeDate) continue;
    const match = w.runs?.find((r) =>
      matchesCategory(r.categoryId, r.categoryName, categoryId, categoryName)
    );
    if (match && (match.distance > 0 || match.durationMinutes > 0 || match.durationSeconds > 0)) {
      const distanceKm =
        match.distanceUnit === 'mi'
          ? (match.distance || 0) * 1.60934
          : match.distance || 0;
      const pace =
        match.pace && match.pace !== '--:--'
          ? match.pace
          : calculatePace(distanceKm, match.durationMinutes, match.durationSeconds);

      return {
        date: w.date,
        workoutTitle: w.title,
        distance: match.distance,
        distanceUnit: match.distanceUnit,
        durationMinutes: match.durationMinutes,
        durationSeconds: match.durationSeconds,
        pace,
      };
    }
  }
  return null;
}

export function formatPreviousStrengthSummary(session: PreviousStrengthSession): string {
  const dateLabel = formatShortWeekdayDate(session.date);
  const setsText = session.sets
    .map((s) => `${s.weight}${session.weightUnit}×${s.reps}`)
    .join(' • ');
  return `Last (${dateLabel}): ${setsText}`;
}

export function formatPreviousRunSummary(session: PreviousRunSession): string {
  const dateLabel = formatShortWeekdayDate(session.date);
  const paceStr = session.pace && session.pace !== '--:--' ? ` (${session.pace})` : '';
  return `Last (${dateLabel}): ${session.distance} ${session.distanceUnit} in ${session.durationMinutes}m ${session.durationSeconds}s${paceStr}`;
}
