export interface BrainState {
  energy: number;              // 0-100
  volatility: number;          // 0-100
  momentum: number;            // -10 to +10
  phase: 'DAY' | 'NIGHT';
  lastReset: string;           // ISO date "YYYY-MM-DD"
}

export interface DailyBrainLog {
  id: string;
  date: string;                // "YYYY-MM-DD"
  energyStart: number;
  energyEnd: number;
  volatilityStart: number;
  volatilityEnd: number;
  momentumEnd: number;
  habitLogs: string[];         // HabitLog IDs
  events: BrainEvent[];
}

export interface BrainEvent {
  id: string;
  timestamp: string;           // ISO datetime
  type: 'habit_positive' | 'habit_negative' | 'emergency' | 'workout' | 'journal' | 'checkin';
  energyDelta: number;
  volatilityDelta: number;
  relatedId?: string;          // Reference to related entity
}
