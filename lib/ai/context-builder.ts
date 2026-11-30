import { useBrainStore } from '../../store/brainStore';
import { useHabitStore } from '../../store/habitStore';
import { useFitnessStore } from '../../store/fitnessStore';
import { useJournalStore } from '../../store/journalStore';
import { useCheckinStore } from '../../store/checkinStore';
import { useEmergencyStore } from '../../store/emergencyStore';
import { useGoalStore } from '../../store/goalStore';
import { useSettingsStore } from '../../store/settingsStore';
import { AIContext } from '../../types';

export function buildAIContext(): AIContext {
  const brainState = useBrainStore.getState();
  const habitState = useHabitStore.getState();
  const fitnessState = useFitnessStore.getState();
  const journalState = useJournalStore.getState();
  const checkinState = useCheckinStore.getState();
  const emergencyState = useEmergencyStore.getState();
  const goalState = useGoalStore.getState();
  const settingsState = useSettingsStore.getState();

  const today = new Date().toISOString().split('T')[0];
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Today's data
  const todayHabitLogs = habitState.logs.filter(l => l.dayContext === today);
  const todayPositiveLogs = todayHabitLogs.filter(l => {
    const habit = habitState.habits.find(h => h.id === l.habitId);
    return habit?.category === 'positive';
  });
  const todayNegativeLogs = todayHabitLogs.filter(l => {
    const habit = habitState.habits.find(h => h.id === l.habitId);
    return habit?.category === 'negative';
  });

  // History
  const last7Days = brainState.history.filter(h => h.date >= sevenDaysAgo);
  const last30Days = brainState.history.filter(h => h.date >= thirtyDaysAgo);

  // Patterns
  const habitLogCounts: Record<string, number> = {};
  habitState.logs.forEach(l => {
    habitLogCounts[l.habitId] = (habitLogCounts[l.habitId] || 0) + 1;
  });

  const sortedHabits = Object.entries(habitLogCounts).sort((a, b) => b[1] - a[1]);
  const mostCommonPositiveHabit = sortedHabits
    .find(([id]) => habitState.habits.find(h => h.id === id)?.category === 'positive')?.[0] || 'none';
  const mostCommonNegativeHabit = sortedHabits
    .find(([id]) => habitState.habits.find(h => h.id === id)?.category === 'negative')?.[0] || 'none';

  // Energy patterns
  const energyValues = last7Days.map(h => h.energyEnd);
  const avgEnergy = energyValues.length > 0
    ? Math.round(energyValues.reduce((a, b) => a + b, 0) / energyValues.length)
    : 70;

  const volatilityValues = last7Days.map(h => h.volatilityEnd);
  const avgVolatility = volatilityValues.length > 0
    ? Math.round(volatilityValues.reduce((a, b) => a + b, 0) / volatilityValues.length)
    : 25;

  const bestEnergyDay = last7Days.reduce((best, h) => 
    h.energyEnd > (best?.energyEnd || 0) ? h : best
  , last7Days[0])?.date || 'today';

  const worstEnergyDay = last7Days.reduce((worst, h) => 
    h.energyEnd < (worst?.energyEnd || 100) ? h : worst
  , last7Days[0])?.date || 'today';

  // Streak
  const streakDays = calculateStreak(brainState.history, emergencyState.sessions);

  return {
    brain: {
      energy: brainState.energy,
      volatility: brainState.volatility,
      momentum: brainState.momentum,
      phase: brainState.phase,
      lastReset: brainState.lastReset,
    },
    today: {
      positiveHabits: todayPositiveLogs,
      negativeHabits: todayNegativeLogs,
      workout: fitnessState.logs.find(l => l.date === today),
      meals: fitnessState.mealLogs.filter(l => l.date === today),
      checkin: checkinState.checkins.find(c => c.date === today),
      recentJournals: journalState.entries.slice(0, 3).map(e => ({
        date: e.timestamp.split('T')[0],
        content: e.freeText,
        mood: e.mood || e.feeling
      })),
      energyTrend: getEnergyTrendToday(brainState.todayEvents),
      volatilityTrend: getVolatilityTrendToday(brainState.todayEvents),
    },
    history: {
      last7Days,
      last30Days,
    },
    patterns: {
      mostCommonPositiveHabit: habitState.habits.find(h => h.id === mostCommonPositiveHabit)?.label || 'none',
      mostCommonNegativeHabit: habitState.habits.find(h => h.id === mostCommonNegativeHabit)?.label || 'none',
      bestEnergyDay,
      worstEnergyDay,
      averageEnergy: avgEnergy,
      averageVolatility: avgVolatility,
      streakDays,
      longestStreak: Math.max(streakDays, ...habitState.habits.map(h => h.bestStreak)),
    },
    goals: goalState.goals.filter(g => g.status === 'active'),
    settings: settingsState.settings,
    emergencyHistory: emergencyState.sessions.slice(-10),
  };
}

function calculateStreak(history: any[], emergencies: any[]): number {
  if (history.length === 0) return 0;
  const sorted = [...history].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (sorted[0].date !== today && sorted[0].date !== yesterday) return 0;
  const lastRelapse = emergencies.filter(e => e.outcome === 'relapsed').sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
  const relapseDate = lastRelapse ? lastRelapse.startedAt.split('T')[0] : null;
  for (let i = 0; i < sorted.length; i++) {
    if (relapseDate && sorted[i].date === relapseDate) break;
    if (i > 0) {
      const d1 = new Date(sorted[i-1].date).getTime();
      const d2 = new Date(sorted[i].date).getTime();
      if ((d1 - d2) / 86400000 > 1.1) break;
    }
    streak++;
  }
  return streak;
}

function getEnergyTrendToday(events: any[]): number[] {
  return events.map(e => e.energyDelta).reduce((acc: number[], delta, i) => {
    const prev = acc[i] || 70;
    acc.push(prev + delta);
    return acc;
  }, [70]);
}

function getVolatilityTrendToday(events: any[]): number[] {
  return events.map(e => e.volatilityDelta).reduce((acc: number[], delta, i) => {
    const prev = acc[i] || 25;
    acc.push(prev + delta);
    return acc;
  }, [25]);
}
