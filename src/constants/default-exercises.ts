import { CategoryItem, WorkoutDayItem } from '@/types/workout';

// No pre-built exercises: user creates their own categories (e.g. Bench Press, Incline Press, Run)
export const DEFAULT_CATEGORIES: CategoryItem[] = [];

// Default workout split day names (user can also add/remove days)
export const DEFAULT_WORKOUT_DAYS: WorkoutDayItem[] = [
  { id: 'day-upper-a', name: 'Upper A', createdAt: 1 },
  { id: 'day-upper-b', name: 'Upper B', createdAt: 2 },
  { id: 'day-lower', name: 'Lower', createdAt: 3 },
  { id: 'day-run', name: 'Run', createdAt: 4 },
];
