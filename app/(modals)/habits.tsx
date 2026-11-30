import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { X, Activity, Info } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import Colors from '@/constants/colors';
import { Spacing, Typography, BorderRadius } from '@/constants/theme';
import { useHabitStore } from '@/store/habitStore';
import { PositiveHabitCard } from '@/components/habits/PositiveHabitCard';
import { NegativeHabitCard } from '@/components/habits/NegativeHabitCard';
import { Card } from '@/components/ui/Card';

export default function HabitsModal() {
  const router = useRouter();
  const { habits, logs: habitLogs } = useHabitStore();
  
  const todayStr = new Date().toISOString().split('T')[0];

  const { positiveHabits, negativeHabits, positiveCompletionMap, negativeCountMap } = useMemo(() => {
    const pos = habits.filter(h => h.category === 'positive');
    const neg = habits.filter(h => h.category === 'negative');
    const todayLogs = habitLogs.filter(l => l.dayContext === todayStr);

    const completionMap: Record<string, boolean> = {};
    const negMap: Record<string, number> = {};

    todayLogs.forEach(log => {
      completionMap[log.habitId] = true;
      negMap[log.habitId] = (negMap[log.habitId] || 0) + 1;
    });

    return {
      positiveHabits: pos,
      negativeHabits: neg,
      positiveCompletionMap: completionMap,
      negativeCountMap: negMap,
    };
  }, [habits, habitLogs, todayStr]);

  return (
    <View style={styles.container}>
      <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
      
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Daily Protocol</Text>
          <Text style={styles.subtitle}>Optimize your behavioral state</Text>
        </View>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.closeButton}
        >
          <X size={20} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card variant="glass" padding="md" style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Info size={14} color={Colors.stable} />
            <Text style={styles.infoTitle}>HOW IT WORKS</Text>
          </View>
          <Text style={styles.infoText}>
            Logging habits directly impacts your Brain Energy and Volatility. Positive habits stabilize your state, while negative habits increase friction.
          </Text>
        </Card>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Activity size={14} color={Colors.focus} />
            <Text style={styles.sectionLabel}>POSITIVE HABITS</Text>
          </View>
          {positiveHabits.map(habit => (
            <PositiveHabitCard 
              key={habit.id} 
              habit={habit} 
              isCompleted={!!positiveCompletionMap[habit.id]} 
            />
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Activity size={14} color={Colors.overload} />
            <Text style={styles.sectionLabel}>FRICTION TRIGGERS</Text>
          </View>
          {negativeHabits.map(habit => (
            <NegativeHabitCard 
              key={habit.id} 
              habit={habit} 
              todayCount={negativeCountMap[habit.id] || 0} 
            />
          ))}
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 11, 0.7)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: Spacing.lg,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: Colors.textMuted,
    marginTop: 2,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  infoCard: {
    marginBottom: Spacing.xl,
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  infoTitle: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.stable,
    letterSpacing: 1,
  },
  infoText: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.md,
  },
  sectionLabel: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    letterSpacing: 1.5,
  },
  bottomSpace: {
    height: 60,
  }
});
