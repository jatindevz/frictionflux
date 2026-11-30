import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Dumbbell, ChevronRight } from 'lucide-react-native';
import { router } from 'expo-router';
import { Card } from '../ui/Card';
import { useFitnessStore } from '../../store/fitnessStore';
import { WORKOUT_SPLIT } from '../../constants/workoutSplit';
import Colors from '../../constants/colors';

export const FitnessCard = () => {
  const { logs } = useFitnessStore();
  const today = new Date().toISOString().split('T')[0];
  const dayOfWeek = new Date().getDay();
  const todayWorkout = WORKOUT_SPLIT.find(d => d.dayNumber === dayOfWeek);
  
  const isCompleted = logs.some(l => l.date === today);

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={() => router.push('/workout' as any)}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Dumbbell size={20} color={Colors.primary} />
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Fitness</Text>
            <Text style={styles.subtitle}>
              {todayWorkout?.theme || 'Rest Day'}
            </Text>
          </View>
          {isCompleted ? (
            <View style={styles.completedBadge}>
              <Text style={styles.completedText}>Done</Text>
            </View>
          ) : (
            <ChevronRight size={20} color={Colors.textSecondary} />
          )}
        </View>
        
        {!isCompleted && todayWorkout && !todayWorkout.isRestDay && (
          <View style={styles.preview}>
            <Text style={styles.previewText}>
              {todayWorkout.exercises.length} exercises scheduled for today
            </Text>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  completedBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  completedText: {
    color: Colors.success,
    fontSize: 12,
    fontWeight: 'bold',
  },
  preview: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  previewText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
});
