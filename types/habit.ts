export interface Habit {
  id: string;
  label: string;
  icon: string;                // Emoji or icon name
  category: 'positive' | 'negative';
  energyDelta: number;         // Effect on energy
  volatilityDelta: number;     // Effect on volatility
  color: string;               // Hex color
  isAddictive?: boolean;       // Compounding effect for negative
  timePreference?: 'morning' | 'afternoon' | 'evening' | 'anytime';
  isActive: boolean;
  createdAt: string;
  streak: number;              // Current streak (for positive)
  bestStreak: number;          // Best streak ever
}

export interface HabitLog {
  id: string;
  habitId: string;
  timestamp: string;
  energyEffect: number;        // Actual effect applied
  volatilityEffect: number;
  notes?: string;
  dayContext: string;          // "YYYY-MM-DD"
}
