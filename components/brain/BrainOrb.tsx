import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View, Text, AccessibilityInfo, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop, G } from 'react-native-svg';
import Colors from '@/constants/colors';
import { Typography } from '@/constants/theme';

interface BrainOrbProps {
  energy: number;
  volatility: number;
  size?: number;
}

export const BrainOrb: React.FC<BrainOrbProps> = ({
  energy,
  volatility,
  size = 220,
}: BrainOrbProps) => {
  const [reduceMotion, setReduceMotion] = React.useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion
    );
    return () => subscription.remove();
  }, []);

  const pulse = useSharedValue(0);
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (!reduceMotion) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2000 + (100 - energy) * 10 }),
          withTiming(0, { duration: 2000 + (100 - energy) * 10 })
        ),
        -1,
        true
      );
      rotation.value = withRepeat(
        withTiming(360, { duration: 20000 }),
        -1,
        false
      );
    }
  }, [energy, reduceMotion]);

  const status = useMemo(() => {
    if (energy >= 80) return { label: 'Stable', color: Colors.focus, secondary: Colors.stable };
    if (energy >= 60) return { label: 'Active', color: Colors.stable, secondary: Colors.focus };
    if (energy >= 40) return { label: 'Friction', color: Colors.warning, secondary: Colors.overload };
    if (energy >= 20) return { label: 'Critical', color: Colors.overload, secondary: Colors.warning };
    return { label: 'Overload', color: Colors.overload, secondary: '#450a0a' };
  }, [energy]);

  const animatedOrbStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(pulse.value, [0, 1], [1, 1.05]) },
      { rotate: `${rotation.value}deg` }
    ],
    opacity: interpolate(pulse.value, [0, 1], [0.8, 1]),
  }));

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(pulse.value, [0, 1], [1, 1.4]) }],
    opacity: interpolate(pulse.value, [0, 1], [0.2, 0.4]),
  }));

  const radius = size / 2.5;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Background Glow */}
      {/* <Animated.View style={[styles.glow, glowStyle, {
        width: size,
        height: size,
        backgroundColor: status.color,
        borderRadius: size / 2,
      }]} /> */}

      <Animated.View style={[styles.orbWrapper, animatedOrbStyle]}>
        <Svg width={size} height={size}>
          <Defs>
            <RadialGradient id="orbGrad" cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor={status.color} stopOpacity="0.6" />
              <Stop offset="70%" stopColor={status.color} stopOpacity="0.1" />
              <Stop offset="100%" stopColor={status.color} stopOpacity="0" />
            </RadialGradient>
          </Defs>

          <G transform={`translate(${size / 2}, ${size / 2})`}>
            {/* Inner layered rings */}
            <Circle r={radius} fill="url(#orbGrad)" />
            <Circle
              r={radius}
              stroke={status.color}
              strokeWidth="0.5"
              fill="none"
              strokeDasharray="4 8"
            />
            <Circle
              r={radius + 10}
              stroke={status.secondary}
              strokeWidth="0.5"
              fill="none"
              strokeDasharray="2 12"
              opacity={0.5}
            />

            {/* Orbiting particles (represented as dots on a larger circle) */}
            <G rotation={volatility * 3.6}>
              <Circle cx={radius + 20} cy="0" r="2" fill={status.color} />
              <Circle cx={-(radius + 20)} cy="0" r="1.5" fill={status.secondary} />
            </G>
          </G>
        </Svg>
      </Animated.View>

      <View style={styles.content}>
        <Text style={styles.value}>{Math.round(energy)}</Text>
        <Text style={styles.label}>STATE</Text>
        <View style={[styles.statusBadge, { borderColor: `${status.color}40` }]}>
          <View style={[styles.statusDot, { backgroundColor: status.color }]} />
          <Text style={[styles.statusText, { color: status.color }]}>{status.label.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  glow: {
    position: 'absolute',
    filter: Platform.OS === 'ios' ? 'blur(40px)' : undefined, // Android doesn't support filter: blur
  },
  orbWrapper: {
    position: 'absolute',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 56,
    fontFamily: 'Inter-Bold',
    color: Colors.text,
    letterSpacing: -2,
    lineHeight: 64,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: Colors.textMuted,
    letterSpacing: 4,
    marginTop: -4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    letterSpacing: 1,
  },
});
