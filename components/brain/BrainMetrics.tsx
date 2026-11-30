import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Zap, Flame, TrendingUp, TrendingDown, Minus } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Card } from '../ui/Card';
import { Typography, Spacing } from '@/constants/theme';

interface BrainMetricsProps {
  energy: number;
  volatility: number;
  momentum: number;
}

const MetricCard: React.FC<{
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  delay?: number;
}> = ({ title, value, icon, color, delay = 0 }: { title: string; value: number | string; icon: React.ReactNode; color: string; delay?: number }) => (
  <Animated.View 
    entering={FadeInDown.delay(delay).duration(600).springify()} 
    style={styles.cardWrapper}
  >
    <Card variant="glass" padding="md" style={styles.card}>
      <View style={styles.headerRow}>
        <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
          {icon}
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={[styles.value, { color }]}>{value}</Text>
    </Card>
  </Animated.View>
);

export const BrainMetrics: React.FC<BrainMetricsProps> = ({
  energy,
  volatility,
  momentum,
}: BrainMetricsProps) => {
  const getEnergyColor = (e: number) => {
    if (e >= 80) return Colors.focus;
    if (e >= 40) return Colors.stable;
    return Colors.overload;
  };

  const getVolatilityColor = (v: number) => {
    if (v < 40) return Colors.focus;
    if (v < 70) return Colors.warning;
    return Colors.overload;
  };

  const getMomentumColor = (m: number) => {
    if (m > 0) return Colors.focus;
    if (m < 0) return Colors.overload;
    return Colors.textMuted;
  };

  const MomentumIcon = momentum > 0 ? TrendingUp : (momentum < 0 ? TrendingDown : Minus);

  return (
    <View style={styles.container}>
      <MetricCard
        title="ENERGY"
        value={`${Math.round(energy)}%`}
        icon={<Zap size={14} color={getEnergyColor(energy)} fill={getEnergyColor(energy)} />}
        color={getEnergyColor(energy)}
        delay={0}
      />
      <MetricCard
        title="VOLATILITY"
        value={`${Math.round(volatility)}%`}
        icon={<Flame size={14} color={getVolatilityColor(volatility)} fill={getVolatilityColor(volatility)} />}
        color={getVolatilityColor(volatility)}
        delay={100}
      />
      <MetricCard
        title="MOMENTUM"
        value={(momentum > 0 ? '+' : '') + momentum.toFixed(1)}
        icon={<MomentumIcon size={14} color={getMomentumColor(momentum)} />}
        color={getMomentumColor(momentum)}
        delay={200}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  cardWrapper: {
    flex: 1,
  },
  card: {
    height: 100,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  iconContainer: {
    padding: 6,
    borderRadius: 8,
  },
  value: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    letterSpacing: -1,
  },
  title: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    letterSpacing: 1,
  },
});
