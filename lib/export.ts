import { documentDirectory, writeAsStringAsync } from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';
import { useBrainStore } from '../store/brainStore';
import { useHabitStore } from '../store/habitStore';
import { useFitnessStore } from '../store/fitnessStore';
import { useJournalStore } from '../store/journalStore';
import { useCheckinStore } from '../store/checkinStore';

export async function exportUserData() {
  const data = {
    brain: useBrainStore.getState().history,
    habits: useHabitStore.getState().logs,
    fitness: useFitnessStore.getState().logs,
    meals: useFitnessStore.getState().mealLogs,
    journal: useJournalStore.getState().entries,
    checkins: useCheckinStore.getState().checkins,
    exportedAt: new Date().toISOString(),
  };

  const jsonString = JSON.stringify(data, null, 2);
  const fileName = `frictionflux_data_${new Date().toISOString().split('T')[0]}.json`;
  const filePath = `${documentDirectory}${fileName}`;

  try {
    await writeAsStringAsync(filePath, jsonString);
    
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(filePath, {
        mimeType: 'application/json',
        dialogTitle: 'Export FrictionFlux Data',
        UTI: 'public.json',
      });
    } else {
      Alert.alert('Export', 'Sharing is not available on this device.');
    }
  } catch (error) {
    console.error('Error exporting data:', error);
    Alert.alert('Export Error', 'Failed to export data. Please try again.');
  }
}

export async function exportCSVData() {
  // Simple CSV export for habit logs
  const logs = useHabitStore.getState().logs;
  const habits = useHabitStore.getState().habits;

  let csv = 'Date,Habit,Category,Energy Effect,Volatility Effect\n';
  
  logs.forEach(log => {
    const habit = habits.find(h => h.id === log.habitId);
    csv += `${log.timestamp},${habit?.label},${habit?.category},${log.energyEffect},${log.volatilityEffect}\n`;
  });

  const fileName = `frictionflux_habits_${new Date().toISOString().split('T')[0]}.csv`;
  const filePath = `${documentDirectory}${fileName}`;

  try {
    await writeAsStringAsync(filePath, csv);
    
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(filePath, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Habit Data',
        UTI: 'public.comma-separated-values-text',
      });
    }
  } catch (error) {
    console.error('Error exporting CSV:', error);
  }
}
