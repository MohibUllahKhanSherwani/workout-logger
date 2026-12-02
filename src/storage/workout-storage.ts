import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_WORKOUT_DAYS } from '@/constants/default-exercises';
import {
  BackupData,
  CategoryItem,
  DailyWorkout,
  WeightUnit,
  WorkoutDayItem,
} from '@/types/workout';

const STORAGE_KEYS = {
  WORKOUTS: '@workout_app_workouts_v3',
  CATEGORIES: '@workout_app_categories_v3',
  WORKOUT_DAYS: '@workout_app_workout_days_v3',
  WORKOUT_DAYS_INIT: '@workout_app_workout_days_init_v3',
  UNIT_PREF: '@workout_app_unit_v3',
};

export async function getStoredWorkouts(): Promise<DailyWorkout[]> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEYS.WORKOUTS);
    if (!json) return [];
    const list: DailyWorkout[] = JSON.parse(json);
    return list.sort((a, b) => b.date.localeCompare(a.date));
  } catch (error) {
    console.error('Failed to load workouts from storage:', error);
    return [];
  }
}

export async function saveWorkout(workout: DailyWorkout): Promise<void> {
  try {
    const workouts = await getStoredWorkouts();
    const existingIndex = workouts.findIndex((w) => w.date === workout.date);

    const workoutToSave: DailyWorkout = {
      ...workout,
      updatedAt: Date.now(),
    };

    let updated: DailyWorkout[];
    if (existingIndex >= 0) {
      updated = [...workouts];
      updated[existingIndex] = workoutToSave;
    } else {
      updated = [workoutToSave, ...workouts];
    }

    // Keep workouts that have exercises, runs, or a selected workout day name
    updated = updated.filter(
      (w) =>
        (w.exercises && w.exercises.length > 0) ||
        (w.runs && w.runs.length > 0) ||
        Boolean(w.title && w.title.trim().length > 0)
    );

    await AsyncStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to save workout:', error);
    throw error;
  }
}

export async function deleteWorkout(date: string): Promise<void> {
  try {
    const workouts = await getStoredWorkouts();
    const filtered = workouts.filter((w) => w.date !== date);
    await AsyncStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to delete workout:', error);
    throw error;
  }
}

export async function getStoredCategories(): Promise<CategoryItem[]> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!json) return [];
    const parsed: CategoryItem[] = JSON.parse(json);
    return parsed;
  } catch (error) {
    console.error('Failed to load categories:', error);
    return [];
  }
}

export async function saveCategory(category: CategoryItem): Promise<CategoryItem[]> {
  try {
    const list = await getStoredCategories();
    const index = list.findIndex((c) => c.id === category.id);
    let updated: CategoryItem[];
    if (index >= 0) {
      updated = [...list];
      updated[index] = category;
    } else {
      updated = [...list, category];
    }
    await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Failed to save category:', error);
    throw error;
  }
}

export async function deleteCategory(id: string): Promise<CategoryItem[]> {
  try {
    const list = await getStoredCategories();
    const filtered = list.filter((c) => c.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(filtered));
    return filtered;
  } catch (error) {
    console.error('Failed to delete category:', error);
    throw error;
  }
}

export async function getStoredWorkoutDays(): Promise<WorkoutDayItem[]> {
  try {
    const initialized = await AsyncStorage.getItem(STORAGE_KEYS.WORKOUT_DAYS_INIT);
    const json = await AsyncStorage.getItem(STORAGE_KEYS.WORKOUT_DAYS);

    if (!initialized && !json) {
      await AsyncStorage.setItem(
        STORAGE_KEYS.WORKOUT_DAYS,
        JSON.stringify(DEFAULT_WORKOUT_DAYS)
      );
      await AsyncStorage.setItem(STORAGE_KEYS.WORKOUT_DAYS_INIT, 'true');
      return DEFAULT_WORKOUT_DAYS;
    }

    if (!json) return [];
    return JSON.parse(json);
  } catch (error) {
    console.error('Failed to load workout days:', error);
    return DEFAULT_WORKOUT_DAYS;
  }
}

export async function saveWorkoutDay(day: WorkoutDayItem): Promise<WorkoutDayItem[]> {
  try {
    const list = await getStoredWorkoutDays();
    const index = list.findIndex((d) => d.id === day.id);
    let updated: WorkoutDayItem[];
    if (index >= 0) {
      updated = [...list];
      updated[index] = day;
    } else {
      updated = [...list, day];
    }
    await AsyncStorage.setItem(STORAGE_KEYS.WORKOUT_DAYS, JSON.stringify(updated));
    await AsyncStorage.setItem(STORAGE_KEYS.WORKOUT_DAYS_INIT, 'true');
    return updated;
  } catch (error) {
    console.error('Failed to save workout day:', error);
    throw error;
  }
}

export async function deleteWorkoutDay(id: string): Promise<WorkoutDayItem[]> {
  try {
    const list = await getStoredWorkoutDays();
    const filtered = list.filter((d) => d.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.WORKOUT_DAYS, JSON.stringify(filtered));
    await AsyncStorage.setItem(STORAGE_KEYS.WORKOUT_DAYS_INIT, 'true');
    return filtered;
  } catch (error) {
    console.error('Failed to delete workout day:', error);
    throw error;
  }
}

export async function getPreferredWeightUnit(): Promise<WeightUnit> {
  try {
    const unit = await AsyncStorage.getItem(STORAGE_KEYS.UNIT_PREF);
    return unit === 'lbs' ? 'lbs' : 'kg';
  } catch {
    return 'kg';
  }
}

export async function setPreferredWeightUnit(unit: WeightUnit): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.UNIT_PREF, unit);
}
