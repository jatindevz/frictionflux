import React, { useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing, withRepeat, withSequence } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';
import Colors from '@/constants/colors';

// Import inline type
interface Habit {
  id: string;
  label: string;
  icon: string;
}

interface HabitSummaryRowProps {
  positiveHabits: Habit[];
  negativeHabits: Habit[];
  todayPositiveCount: number;
  todayNegativeCount: number;
  positiveCompletionMap: Record<string, boolean>;
}

export const HabitSummaryRow: React.FC<HabitSummaryRowProps> = ({
  positiveHabits,
  todayPositiveCount,
  todayNegativeCount,
  positiveCompletionMap,
}) => {
  const totalPositive = positiveHabits.length;
  const targetFraction = totalPositive > 0 ? todayPositiveCount / totalPositive : 0;
  
  const progress = useSharedValue(0);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    progress.value = withTiming(targetFraction, { 
      duration: 800, 
      easing: Easing.out(Easing.cubic) 
    });

    if (todayNegativeCount > 0) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 500 }),
          withTiming(1, { duration: 500 })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = 1;
    }
  }, [targetFraction, todayNegativeCount, progress, pulseScale]);

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const animatedPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.positiveSection}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Positive</Text>
          <Text style={styles.fractionText}>{todayPositiveCount}/{totalPositive}</Text>
        </View>
        <View style={styles.progressBarBg}>
          <Animated.View style={[styles.progressBarFill, animatedProgressStyle]} />
        </View>
        <View style={styles.habitIconsRow}>
          {positiveHabits.map((h) => (
            <Text 
              key={h.id} 
              style={[styles.habitIcon, { opacity: positiveCompletionMap[h.id] ? 1 : 0.3 }]}
            >
              {h.icon}
            </Text>
          ))}
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.negativeSection}>
        <Text style={styles.sectionTitle}>Negative</Text>
        {todayNegativeCount === 0 ? (
          <View style={styles.zeroBadge}>
            <Check size={16} color={Colors.success} />
          </View>
        ) : (
          <Animated.View style={[styles.warningBadge, animatedPulseStyle]}>
            <Text style={styles.warningText}>{todayNegativeCount}</Text>
          </Animated.View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    alignItems: 'stretch',
  },
  positiveSection: {
    flex: 1,
    paddingRight: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  fractionText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: 3,
  },
  habitIconsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  habitIcon: {
    fontSize: 14,
  },
  divider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  negativeSection: {
    paddingLeft: 16,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    minWidth: 80,
  },
  zeroBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  warningBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.5)',
  },
  warningText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.danger,
  },
});
