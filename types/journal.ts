export interface JournalEntry {
  id: string;
  timestamp: string;
  feeling: string;             // Free text or structured
  mood?: number;               // 1-5 optional quick mood
  trigger?: string;
  nextAction?: string;
  freeText: string;
  energyAtTime: number;
  volatilityAtTime: number;
  tags: string[];
}
