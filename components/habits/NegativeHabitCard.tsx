import React from 'react';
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
import { AlertTriangle } from 'lucide-react-native';
import { Habit } from '../../types/habit';
import { useHabitStore } from '../../store/habitStore';
import Colors from '../../constants/colors';
import { Card } from '../ui/Card';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';

interface NegativeHabitCardProps {
  habit: Habit;
  todayCount: number;
}

export const NegativeHabitCard: React.FC<NegativeHabitCardProps> = ({
  habit,
  todayCount,
}: NegativeHabitCardProps) => {
  const scale = useSharedValue(1);
  const logHabit = useHabitStore((state) => state.logHabit);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

    scale.value = withSequence(
      withTiming(0.96, { duration: 100 }),
      withSpring(1, { damping: 12 })
    );

    logHabit(habit.id);
  };

  const multiplier = todayCount > 0 ? 1 + todayCount * 0.25 : 1;
  const effectiveEnergy = Math.round(habit.energyDelta * multiplier);
  const effectiveVolatility = Math.round(habit.volatilityDelta * multiplier);

  return (
    <Animated.View entering={FadeInRight.duration(600).springify()}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <Card 
          variant={todayCount > 0 ? 'flat' : 'glass'} 
          padding="md" 
          style={[styles.container, todayCount > 0 && styles.active]}
        >
          <Animated.View style={[styles.content, animatedStyle]}>
            <View style={styles.left}>
              <View style={[styles.iconBox, { backgroundColor: `${habit.color}15` }]}>
                <Text style={styles.icon}>{habit.icon}</Text>
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.label}>{habit.label}</Text>
                <Text style={styles.effect}>
                  {effectiveEnergy} ENERGY · +{effectiveVolatility} VOL
                </Text>
              </View>
            </View>

            <View style={styles.right}>
              {todayCount > 0 ? (
                <View style={styles.countBadge}>
                  <AlertTriangle size={10} color={Colors.overload} />
                  <Text style={styles.countText}>×{todayCount}</Text>
                </View>
              ) : (
                <View style={styles.addBtn}>
                   <Text style={styles.addBtnText}>+</Text>
                </View>
              )}
            </View>
          </Animated.View>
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
  active: {
    borderColor: Colors.overload + '40',
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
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
  effect: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  right: {
    alignItems: 'flex-end',
  },
  addBtn: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  addBtnText: {
    color: Colors.textMuted,
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    marginTop: -2,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.overload + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  countText: {
    fontSize: 11,
    fontFamily: 'Inter-Bold',
    color: Colors.overload,
  },
});
