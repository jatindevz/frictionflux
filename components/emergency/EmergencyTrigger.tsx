import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat,
  withTiming,
  Easing
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import Colors from '../../constants/colors';

interface EmergencyTriggerProps {
  size?: number;
}

export const EmergencyTrigger: React.FC<EmergencyTriggerProps> = ({
  size = 200,
}) => {
  const router = useRouter();
  const pulse = useSharedValue(1);
  const glow = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1.05, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    glow.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [pulse, glow]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + glow.value * 0.3,
  }));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.push('/(modals)/emergency' as any);
  };

  return (
    <View style={styles.container}>
      {/* Glow effect */}
      <Animated.View style={[styles.glow, glowAnimatedStyle, { width: size + 40, height: size + 40 }]} />

      <Animated.View style={animatedStyle}>
        <TouchableOpacity
          onPress={handlePress}
          activeOpacity={0.9}
          style={{ width: size, height: size }}
        >
          <LinearGradient
            colors={[Colors.danger, '#CC0000', '#990000']}
            style={[styles.button, { width: size, height: size, borderRadius: size / 2 }]}
          >
            <Text style={styles.icon}>⚠️</Text>
            <Text style={styles.label}>EMERGENCY</Text>
            <Text style={styles.sublabel}>Tap when overwhelmed</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  glow: {
    position: 'absolute',
    backgroundColor: Colors.danger,
    borderRadius: 999,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  icon: {
    fontSize: 48,
    marginBottom: 8,
  },
  label: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: 2,
  },
  sublabel: {
    fontSize: 12,
    color: Colors.white,
    opacity: 0.8,
    marginTop: 4,
  },
});
