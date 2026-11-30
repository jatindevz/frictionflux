import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Pause, Play, RotateCcw, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '../../constants/colors';

type BreathingPhase = 'inhale' | 'hold1' | 'exhale' | 'hold2';

interface PhaseConfig {
  instruction: string;
  duration: number;
  targetValue: number;
}

const PHASE_CONFIG: Record<BreathingPhase, PhaseConfig> = {
  inhale: { instruction: 'INHALE', duration: 4000, targetValue: 1 },
  hold1: { instruction: 'HOLD', duration: 4000, targetValue: 1 },
  exhale: { instruction: 'EXHALE', duration: 4000, targetValue: 0 },
  hold2: { instruction: 'HOLD', duration: 4000, targetValue: 0 },
};

const PHASES: BreathingPhase[] = ['inhale', 'hold1', 'exhale', 'hold2'];
const BREATH_DURATION = 4; // seconds per phase

export default function BreatheModal() {
  const router = useRouter();
  const breatheValue = useSharedValue(0);
  
  const [phase, setPhase] = useState<BreathingPhase>('inhale');
  const [countdown, setCountdown] = useState(BREATH_DURATION);
  const [isActive, setIsActive] = useState(true);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  
  // Use refs and shared values for reliable thread-safe access
  const isActiveRef = useRef(true);
  const phaseIndexRef = useRef(0);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Check for reduce motion preference
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion
    );
    return () => subscription.remove();
  }, []);

  // Clear interval on unmount
  useEffect(() => {
    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, []);

  // Start countdown timer for current phase
  const startCountdown = useCallback(() => {
    setCountdown(BREATH_DURATION);
    
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    
    countdownIntervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          return BREATH_DURATION;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  // Animate to next phase
  const animateToNextPhase = useCallback(() => {
    if (!isActiveRef.current) return;

    const nextIndex = (phaseIndexRef.current + 1) % PHASES.length;
    const nextPhase = PHASES[nextIndex];
    const config = PHASE_CONFIG[nextPhase];
    
    phaseIndexRef.current = nextIndex;
    
    // Haptic feedback on phase change
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    setPhase(nextPhase);
    startCountdown();
    
    // Track cycles
    if (nextPhase === 'inhale') {
      setCyclesCompleted(c => c + 1);
    }
    
    const duration = reduceMotion ? 0 : config.duration;
    const targetValue = config.targetValue;

    // Callback to trigger next phase
    const onFinish = (finished: boolean | undefined) => {
      'worklet';
      if (finished && isActiveRef.current) {
        runOnJS(animateToNextPhase)();
      }
    };

    // If target is same as current (HOLD phase), use withDelay to ensure duration is respected
    if (targetValue === breatheValue.value && duration > 0) {
      breatheValue.value = withDelay(duration, withTiming(targetValue, { duration: 0 }, onFinish));
    } else {
      breatheValue.value = withTiming(
        targetValue,
        { 
          duration,
          easing: Easing.inOut(Easing.ease)
        },
        onFinish
      );
    }
  }, [reduceMotion, startCountdown, breatheValue]);

  // Start breathing cycle
  const startBreathing = useCallback(() => {
    setIsActive(true);
    isActiveRef.current = true;
    phaseIndexRef.current = 0;
    setPhase('inhale');
    startCountdown();
    
    breatheValue.value = withTiming(
      1,
      { 
        duration: reduceMotion ? 0 : 4000,
        easing: Easing.inOut(Easing.ease)
      },
      (finished) => {
        'worklet';
        if (finished && isActiveRef.current) {
          runOnJS(animateToNextPhase)();
        }
      }
    );
  }, [animateToNextPhase, reduceMotion, startCountdown, breatheValue]);

  // Pause breathing
  const pauseBreathing = useCallback(() => {
    setIsActive(false);
    isActiveRef.current = false;
    cancelAnimation(breatheValue);
    
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [breatheValue]);

  // Reset breathing
  const resetBreathing = useCallback(() => {
    pauseBreathing();
    setCyclesCompleted(0);
    setPhase('inhale');
    setCountdown(BREATH_DURATION);
    breatheValue.value = 0;
    phaseIndexRef.current = 0;
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [pauseBreathing]);

  // Start on mount
  useEffect(() => {
    startBreathing();
    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, []);

  // Animated styles
  const animatedCircleStyle = useAnimatedStyle(() => {
    const scale = interpolate(breatheValue.value, [0, 1], [1, 2]);
    const opacity = interpolate(breatheValue.value, [0, 1], [0.4, 0.9]);
    return { transform: [{ scale }], opacity };
  });

  const animatedGlowStyle = useAnimatedStyle(() => {
    const scale = interpolate(breatheValue.value, [0, 1], [1, 2.5]);
    const opacity = interpolate(breatheValue.value, [0, 1], [0, 0.3]);
    return { transform: [{ scale }], opacity };
  });

  const animatedBoxStyle = useAnimatedStyle(() => {
    const borderOpacity = interpolate(breatheValue.value, [0, 1], [0.3, 0.8]);
    return { borderColor: `rgba(99, 102, 241, ${borderOpacity})` };
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.cycleCount}>{cyclesCompleted} cycles</Text>
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={styles.closeButton}
          accessibilityLabel="Close breathing exercise"
          accessibilityRole="button"
        >
          <X color={Colors.white} size={24} />
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Breathing Circle Container */}
        <View style={styles.breathingContainer}>
          {/* Background Glow */}
          <Animated.View style={[styles.outerGlow, animatedGlowStyle]} />
          
          {/* Glass Box */}
          <Animated.View style={[styles.glassBox, animatedBoxStyle]}>
            <BlurView intensity={20} tint="dark" style={styles.blurContainer}>
              {/* Inner Circle */}
              <View style={styles.circleContainer}>
                <Animated.View style={[styles.breathingCircle, animatedCircleStyle]} />
                <View style={styles.staticCircle}>
                  <Text style={styles.countdown}>{countdown}</Text>
                </View>
              </View>
            </BlurView>
          </Animated.View>
        </View>

        {/* Phase Instruction */}
        <View style={styles.textContainer}>
          <Text style={styles.instruction}>{PHASE_CONFIG[phase].instruction}</Text>
          <Text style={styles.techniqueName}>Box Breathing</Text>
          <Text style={styles.description}>
            4 seconds each: inhale, hold, exhale, hold{'\n'}
            Follow the circle to calm your mind
          </Text>
        </View>

        {/* Progress Indicators */}
        <View style={styles.phaseIndicators}>
          {PHASES.map((p, index) => (
            <View
              key={p}
              style={[
                styles.phaseDot,
                phase === p && styles.phaseDotActive,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Control Buttons */}
      <View style={styles.controls}>
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={resetBreathing}
          accessibilityLabel="Reset breathing exercise"
        >
          <RotateCcw color={Colors.textSecondary} size={24} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.mainButton, isActive && styles.mainButtonActive]}
          onPress={isActive ? pauseBreathing : startBreathing}
          accessibilityLabel={isActive ? "Pause breathing" : "Start breathing"}
        >
          {isActive ? (
            <Pause color={Colors.white} size={32} />
          ) : (
            <Play color={Colors.white} size={32} />
          )}
        </TouchableOpacity>

        <View style={styles.placeholderButton} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  cycleCount: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  breathingContainer: {
    width: 280,
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  outerGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#6366F1',
  },
  glassBox: {
    width: 260,
    height: 260,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  blurContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleContainer: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathingCircle: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6366F1',
  },
  staticCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    backgroundColor: 'rgba(10, 10, 15, 0.8)',
  },
  countdown: {
    color: Colors.white,
    fontSize: 36,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  instruction: {
    color: '#6366F1',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 4,
    marginBottom: 8,
  },
  techniqueName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  phaseIndicators: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  phaseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  phaseDotActive: {
    backgroundColor: '#6366F1',
    width: 24,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
    paddingBottom: 40,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  mainButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  mainButtonActive: {
    backgroundColor: '#6366F1',
  },
  placeholderButton: {
    width: 56,
    height: 56,
  },
});