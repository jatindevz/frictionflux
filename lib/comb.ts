export interface COMBScores {
  physicalCapability: number;
  psychologicalCapability: number;
  physicalOpportunity: number;
  socialOpportunity: number;
  reflectiveMotivation: number;
  automaticMotivation: number;
  overall: number;
  weakest: string;
  diagnosis: string;           // Human-readable summary
  lastCalculated: number;
}

export function calculateCOMBScores(
  energy: number,
  volatility: number,
  momentum: number,
  streak: number,
  positiveCount: number,
  negativeCount: number
): COMBScores {
  // 1. Physical Capability
  // 0.4 * normalizedEnergy + 0.35 * physicalTaskCompletion + 0.25 * fitnessConsistency
  // Simplified for Phase 2: heavily rely on energy
  const physicalCapability = (energy * 0.6) + (positiveCount > 0 ? 40 : 20);

  // 2. Psychological Capability
  // 0.35 * urgeAversionRate + 0.25 * journalConsistency + 0.20 * taskSuccessRate + ...
  // Simplified: heavily affected by volatility (inversely)
  const psychologicalCapability = Math.max(0, 100 - volatility * 0.8) * 0.6 + (positiveCount * 10);

  // 3. Physical Opportunity
  // 0.30 * blockersProgress + 0.25 * negativeHabitResistance + 0.25 * positiveHabitEase + ...
  // Simplified: based on resistance to negative habits
  const physicalOpportunity = 100 - (negativeCount * 15);

  // 4. Social Opportunity
  // Baseline 40 + adjustments
  const socialOpportunity = 50 + (positiveCount > 2 ? 10 : 0);

  // 5. Reflective Motivation
  // 0.35 * identityGoalAlignment + 0.25 * commitmentFulfillment + 0.20 * streakNormalized
  // Simplified: heavily influenced by streak
  const reflectiveMotivation = Math.min(100, 40 + (streak * 5));

  // 6. Automatic Motivation
  // 0.30 * positiveAutomaticity + 0.30 * (100 - negativePullStrength) + 0.20 * momentumTrend
  // Simplified: heavily influenced by momentum
  const normalizedMomentum = ((momentum + 10) / 20) * 100; // -10..10 mapped to 0..100
  const automaticMotivation = (normalizedMomentum * 0.5) + (100 - negativeCount * 20) * 0.5;

  // Clamp all to 0-100
  const clamp = (val: number) => Math.max(0, Math.min(100, Math.round(val)));
  
  const scores = {
    physicalCapability: clamp(physicalCapability),
    psychologicalCapability: clamp(psychologicalCapability),
    physicalOpportunity: clamp(physicalOpportunity),
    socialOpportunity: clamp(socialOpportunity),
    reflectiveMotivation: clamp(reflectiveMotivation),
    automaticMotivation: clamp(automaticMotivation),
  };

  const overall = Math.round(
    Object.values(scores).reduce((a, b) => a + b, 0) / 6
  );

  // Find weakest component
  const weakestKey = Object.keys(scores).reduce((a, b) => 
    scores[a as keyof typeof scores] < scores[b as keyof typeof scores] ? a : b
  );

  const diagnoses: Record<string, string> = {
    physicalCapability: "You're lacking physical energy. Focus on rest or light movement.",
    psychologicalCapability: "High volatility is draining your mental capacity. Use grounding techniques.",
    physicalOpportunity: "Your environment might be enabling negative habits. Reduce friction for good habits.",
    socialOpportunity: "You might be feeling isolated. Try connecting with someone or sharing your progress.",
    reflectiveMotivation: "Your streak is low and goals feel distant. Reconnect with your 'Why'.",
    automaticMotivation: "Negative habits are pulling you down. Build positive momentum with small wins.",
  };

  const formattedWeakestKey = weakestKey.replace(/([A-Z])/g, ' $1').trim().replace(/^\w/, c => c.toUpperCase());

  return {
    ...scores,
    overall,
    weakest: formattedWeakestKey,
    diagnosis: diagnoses[weakestKey] || "You're doing well. Keep building momentum.",
    lastCalculated: Date.now(),
  };
}
