import { useEffect } from 'react';
import { useCOMBStore } from '../store/combStore';
import { useBrainStore } from '../store/brainStore';
import { useHabitStore } from '../store/habitStore';

export function useCOMB() {
  const { scores, recalculate } = useCOMBStore();
  const energy = useBrainStore(state => state.energy);
  const volatility = useBrainStore(state => state.volatility);
  const momentum = useBrainStore(state => state.momentum);
  const habitLogs = useHabitStore(state => state.logs);

  // Recalculate whenever core inputs change
  useEffect(() => {
    recalculate();
  }, [energy, volatility, momentum, habitLogs.length, recalculate]);

  return scores;
}
