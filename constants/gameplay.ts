/**
 * Game Balance & Behavioral Physics Constants
 */

export const GAMEPLAY = {
  // Energy Metrics
  ENERGY_BASELINE: 40,
  ENERGY_CARRY_WEIGHT: 0.6,
  
  // Volatility Metrics
  VOLATILITY_PENALTY_WEIGHT: 0.2,
  VOLATILITY_CARRY_WEIGHT: 0.3,
  
  // Momentum Metrics
  MOMENTUM_MIN: -10,
  MOMENTUM_MAX: 10,
  MOMENTUM_SMOOTHING: 0.6, // Higher = slower momentum changes
  
  // Habit Multipliers
  ADDICTIVE_HABIT_MULTIPLIER: 0.25, // Increase per log per day
  
  // Thresholds
  HIGH_VOLATILITY_THRESHOLD: 60,
  LOW_ENERGY_THRESHOLD: 20,
  STREAK_MOMENTUM_BONUS: 0.5,
};

export const BRAIN_PHASES = {
  DAY: 'DAY',
  NIGHT: 'NIGHT',
};
