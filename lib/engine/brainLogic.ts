import { BrainEvent, BrainState } from '../../types/brain';
import { GAMEPLAY } from '../../constants/gameplay';

/**
 * Pure functions for brain state calculations to keep stores thin.
 */

export const calculateNewState = (
  currentState: BrainState,
  energyDelta: number,
  volatilityDelta: number
): Pick<BrainState, 'energy' | 'volatility' | 'momentum'> => {
  // Calculate new values with bounds
  const newEnergy = Math.max(0, Math.min(100, currentState.energy + energyDelta));
  const newVolatility = Math.max(0, Math.min(100, currentState.volatility + volatilityDelta));

  // Calculate momentum (weighted moving average)
  // Momentum increases with positive energy delta, decreases with negative
  const newMomentum = Math.max(
    GAMEPLAY.MOMENTUM_MIN,
    Math.min(
      GAMEPLAY.MOMENTUM_MAX,
      currentState.momentum * GAMEPLAY.MOMENTUM_SMOOTHING + energyDelta * (1 - GAMEPLAY.MOMENTUM_SMOOTHING)
    )
  );

  return {
    energy: Math.round(newEnergy),
    volatility: Math.round(newVolatility),
    momentum: Math.round(newMomentum * 10) / 10,
  };
};

export const calculateDailyRollover = (currentState: BrainState): Pick<BrainState, 'energy' | 'volatility' | 'momentum'> => {
  // Calculate carry-over with volatility penalty
  const penalizedEnergy = Math.max(0, 
    currentState.energy - currentState.volatility * GAMEPLAY.VOLATILITY_PENALTY_WEIGHT
  );
  
  const carryEnergy = Math.round(
    penalizedEnergy * GAMEPLAY.ENERGY_CARRY_WEIGHT + 
    GAMEPLAY.ENERGY_BASELINE * (1 - GAMEPLAY.ENERGY_CARRY_WEIGHT)
  );
  
  const carryVolatility = Math.round(currentState.volatility * GAMEPLAY.VOLATILITY_CARRY_WEIGHT);

  return {
    energy: carryEnergy,
    volatility: carryVolatility,
    momentum: 0, // Momentum resets daily
  };
};

export const getEmotionalState = (energy: number, volatility: number) => {
  if (volatility > 60) return 'SPIRALING';
  if (energy < 20) return 'BURNOUT';
  if (energy > 80 && volatility < 20) return 'FLOW';
  if (energy > 50 && volatility < 40) return 'STABLE';
  return 'UNSTABLE';
};
