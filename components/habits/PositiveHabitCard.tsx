import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  withSequence,
  withTiming,
  FadeInRight
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Check, Flame } from 'lucide-react-native';
import { Habit, HabitLog } from '../../types/habit';
import { useHabitStore } from '../../store/habitStore';
import Colors from '../../constants/colors';
import { Card } from '../ui/Card';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';

interface PositiveHabitCardProps {
  habit: Habit;
  isCompleted: boolean;
  log?: HabitLog;
}

export const PositiveHabitCard: React.FC<PositiveHabitCardProps> = ({
  habit,
  isCompleted,
  log,
}: PositiveHabitCardProps) => {
  const scale = useSharedValue(1);
  const checkScale = useSharedValue(isCompleted ? 1 : 0);
  const logHabit = useHabitStore((state) => state.logHabit);
  const isLogging = useRef(false);

  useEffect(() => {
    checkScale.value = withSpring(isCompleted ? 1 : 0, { damping: 15 });
  }, [isCompleted]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkScale.value,
  }));

  const handlePress = async () => {
    if (isCompleted || isLogging.current) return;
    isLogging.current = true;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    scale.value = withSequence(
      withTiming(0.96, { duration: 100 }),
      withSpring(1, { damping: 12 })
    );

    logHabit(habit.id);
    setTimeout(() => { isLogging.current = false; }, 300);
  };

  return (
    <Animated.View entering={FadeInRight.duration(600).springify()}>
      <TouchableOpacity
        onPress={handlePress}
        disabled={isCompleted}
        activeOpacity={0.7}
      >
        <Card 
          variant={isCompleted ? 'flat' : 'glass'} 
          padding="md" 
          style={[styles.container, isCompleted && styles.completed]}
        >
          <Animated.View style={[styles.content, animatedStyle]}>
            <View style={styles.left}>
              <View style={[styles.iconBox, { backgroundColor: `${habit.color}15` }]}>
                <Text style={styles.icon}>{habit.icon}</Text>
              </View>
              <View style={styles.textContainer}>
                <Text style={[styles.label, isCompleted && styles.labelCompleted]}>
                  {habit.label}
                </Text>
                <Text style={styles.effect}>
                  +{habit.energyDelta} ENERGY · {habit.volatilityDelta} VOL
                </Text>
              </View>
            </View>

            <View style={[styles.checkbox, isCompleted && { borderColor: Colors.progress }]}>
              <Animated.View style={[styles.checkInner, checkAnimatedStyle]}>
                <Check size={14} color={Colors.background} strokeWidth={3} />
              </Animated.View>
            </View>
          </Animated.View>

          {habit.streak > 0 && (
            <View style={styles.streakBadge}>
              <Flame size={10} color={Colors.warning} fill={Colors.warning} />
              <Text style={styles.streakText}>{habit.streak}</Text>
            </View>
          )}
        </Card>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  completed: {
    opacity: 0.5,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  icon: {
    fontSize: 20,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    fontFamily: 'Inter-Bold',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  labelCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  effect: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  checkInner: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
    backgroundColor: Colors.progress,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakBadge: {
    position: 'absolute',
    top: 10,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  streakText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.warning,
  },
});
