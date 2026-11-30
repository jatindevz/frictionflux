import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { BookHeart, CheckCircle, Dumbbell, Wind, Activity } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, FadeInUp } from 'react-native-reanimated';
import { Spacing, Typography, BorderRadius } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const ActionButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  color: string;
  onPress: () => void;
  delay?: number;
}> = ({ icon, label, color, onPress, delay = 0 }: {
  icon: React.ReactNode;
  label: string;
  color: string;
  onPress: () => void;
  delay?: number;
}) => {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    const handlePressIn = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      scale.value = withTiming(0.95, { duration: 80 });
    };

    const handlePressOut = () => {
      scale.value = withSpring(1, { damping: 12 });
    };

    return (
      <Animated.View entering={FadeInUp.delay(delay).duration(600).springify()} style={styles.actionWrapper}>
        <AnimatedPressable
          style={[styles.button, animatedStyle]}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={onPress}
        >
          <View style={[styles.iconContainer, { backgroundColor: `${color}15`, borderColor: `${color}30` }]}>
            {icon}
          </View>
          <Text style={styles.label}>{label.toUpperCase()}</Text>
        </AnimatedPressable>
      </Animated.View>
    );
  };

export const QuickActions: React.FC = () => {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* <ActionButton
        label="Check"
        icon={<CheckCircle size={20} color={Colors.focus} />}
        color={Colors.focus}
        onPress={() => router.push('/(modals)/checkin')}
        delay={100}
      /> */}
      <ActionButton
        label="Journal"
        icon={<BookHeart size={20} color={Colors.stable} />}
        color={Colors.stable}
        onPress={() => router.push('/(modals)/journal')}
        delay={200}
      />
      <ActionButton
        label="Breathe"
        icon={<Wind size={20} color={Colors.progress} />}
        color={Colors.progress}
        onPress={() => router.push('/(modals)/breathe')}
        delay={300}
      />
      <ActionButton
        label="Workout"
        icon={<Dumbbell size={20} color={Colors.warning} />}
        color={Colors.warning}
        onPress={() => router.push('/(modals)/workout')}
        delay={400}
      />
      <ActionButton
        label="Habits"
        icon={<Activity size={20} color={Colors.focus} />}
        color={Colors.focus}
        onPress={() => router.push('/(modals)/habits')}
        delay={500}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  actionWrapper: {
    flex: 1,
  },
  button: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    height: 100,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  label: {
    fontSize: 9,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    letterSpacing: 1,
  },
});
