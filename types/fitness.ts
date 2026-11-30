export interface Exercise {
  id: string;
  name: string;
  sets: string;
  reps?: string;
  weight?: string;
  notes?: string;
  isMainLift?: boolean;
}

export interface WorkoutDay {
  dayNumber: number;           // 0-6 (Sunday-Saturday)
  dayName: string;
  theme: string;
  exercises: Exercise[];
  isRestDay?: boolean;
  restMessage?: string;
}

export interface WorkoutLog {
  id: string;
  date: string;                // "YYYY-MM-DD"
  workoutDayId: number;
  exercisesCompleted: string[];// Exercise IDs
  completedAt?: string;
  energyEffect: number;
  volatilityEffect: number;
}

export interface Meal {
  id: string;
  time: string;                // "HH:mm"
  name: string;
  contents: string;
  focus: string;
  icon: string;
}

export interface MealLog {
  id: string;
  mealId: string;
  date: string;
  completed: boolean;
  completedAt?: string;
}
