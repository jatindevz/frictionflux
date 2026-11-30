export interface EmergencySession {
  id: string;
  startedAt: string;
  endedAt: string;
  duration: number;            // Seconds
  outcome: 'survived' | 'relapsed' | 'ongoing';
  energyBefore: number;
  volatilityBefore: number;
  energyAfter?: number;
  volatilityAfter?: number;
  technique: 'countdown' | 'breathing' | 'grounding' | 'walk' | 'cold_water';
  notes?: string;
}
