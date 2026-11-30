import React from 'react';
import { View, StyleSheet, ViewStyle, Platform, StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import Colors from '../../constants/colors';
import { BorderRadius, Spacing, Effects } from '../../constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'flat' | 'outline' | 'glass';
  intensity?: number;
  padding?: keyof typeof Spacing;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  style, 
  variant = 'default',
  intensity = 20,
  padding = 'lg'
}: CardProps) => {
  const content = (
    <View style={[
      styles.base,
      { padding: Spacing[padding as keyof typeof Spacing] },
      variant !== 'glass' ? (styles[variant as keyof typeof styles] as ViewStyle) : null,
      style
    ]}>
      {children}
    </View>
  );

  if (variant === 'glass') {
    return (
      <View style={[styles.glassContainer, style]}>
        <BlurView 
          intensity={intensity} 
          tint="dark" 
          style={StyleSheet.absoluteFill} 
        />
        <View style={[styles.base, styles.glass, { padding: Spacing[padding as keyof typeof Spacing] }]}>
          {children}
        </View>
      </View>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  glassContainer: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  default: {
    backgroundColor: Colors.surface,
    ...Effects.subtleShadow,
  },
  flat: {
    backgroundColor: Colors.surface,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  glass: {
    backgroundColor: 'transparent',
  },
});
