export interface DailyCheckin {
  id: string;
  date: string;                // "YYYY-MM-DD"
  timestamp: string;
  mood: number;                // 1-5
  energy: number;              // Self-assessed 1-10
  intention: string;           // Today's goal
  gratitude: string[];         // 3 things grateful for
  energyAtTime: number;        // Brain state at checkin
  volatilityAtTime: number;
}
