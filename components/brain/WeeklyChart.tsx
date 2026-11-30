import Colors from '@/constants/colors';
import { format, parseISO } from 'date-fns';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface DailyBrainLog {
  id: string;
  date: string; // ISO date
  energyEnd: number;
  volatilityEnd: number;
}

interface WeeklyChartProps {
  history: DailyBrainLog[];
}

export const WeeklyChart: React.FC<WeeklyChartProps> = ({ history }) => {
  // We need the last 7 days of data
  // Sort history by date descending
  const sortedHistory = [...history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const last7Days = sortedHistory.slice(-7);

  const progress = useSharedValue(0);

  const animatedEnergyProps = useAnimatedProps(() => {
    const length = 1000; // approximation of path length
    return {
      strokeDashoffset: length - length * progress.value,
      strokeDasharray: length,
    };
  });

  const animatedVolProps = useAnimatedProps(() => {
    const length = 1000;
    return {
      strokeDashoffset: length - length * progress.value,
      strokeDasharray: length,
    };
  });

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, { duration: 1500 });
  }, [history, progress]);

  if (last7Days.length < 2) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>WEEKLY TRENDS</Text>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Need 2+ days of data to show trends.</Text>
        </View>
      </View>
    );
  }

  const width = 300;
  const height = 120;
  const paddingX = 20;
  const paddingY = 20;
  
  const graphWidth = width - paddingX * 2;
  const graphHeight = height - paddingY * 2;

  const points = last7Days.map((log, index) => {
    const x = paddingX + (index / (last7Days.length - 1)) * graphWidth;
    const yEnergy = paddingY + graphHeight - (log.energyEnd / 100) * graphHeight;
    const yVolatility = paddingY + graphHeight - (log.volatilityEnd / 100) * graphHeight;
    const dayLabel = format(parseISO(log.date), 'EEE');
    return { x, yEnergy, yVolatility, dayLabel };
  });

  const getPathFromPoints = (pts: typeof points, key: 'yEnergy' | 'yVolatility') => {
    if (pts.length === 0) return '';
    const start = pts[0];
    let d = `M ${start.x} ${start[key]}`;
    // simple lines
    for (let i = 1; i < pts.length; i++) {
      d += ` L ${pts[i].x} ${pts[i][key]}`;
    }
    return d;
  };

  const energyPath = getPathFromPoints(points, 'yEnergy');
  const volatilityPath = getPathFromPoints(points, 'yVolatility');

  const getAreaPath = (pts: typeof points) => {
    if (pts.length === 0) return '';
    const p = getPathFromPoints(pts, 'yEnergy');
    const first = pts[0];
    const last = pts[pts.length - 1];
    return `${p} L ${last.x} ${height - paddingY} L ${first.x} ${height - paddingY} Z`;
  };

  const areaPath = getAreaPath(points);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>WEEKLY TRENDS</Text>
      <View style={styles.chartWrapper}>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.success }]} />
            <Text style={styles.legendText}>Energy</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.danger }]} />
            <Text style={styles.legendText}>Volatility</Text>
          </View>
        </View>

        <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
          <Defs>
            <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={Colors.success} stopOpacity="0.2" />
              <Stop offset="1" stopColor={Colors.success} stopOpacity="0" />
            </LinearGradient>
          </Defs>

          {/* Area under energy line */}
          <Path d={areaPath} fill="url(#areaGrad)" />

          {/* Grid lines (25, 50, 75) */}
          {[25, 50, 75].map(val => {
            const y = paddingY + graphHeight - (val / 100) * graphHeight;
            return (
              <Path key={val} d={`M ${paddingX} ${y} L ${width - paddingX} ${y}`} stroke={Colors.border} strokeWidth={1} strokeDasharray="4,4" />
            );
          })}

          {/* Energy Line */}
          <AnimatedPath 
            animatedProps={animatedEnergyProps} 
            d={energyPath} 
            stroke={Colors.success} 
            strokeWidth={3} 
            fill="none" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />

          {/* Volatility Line */}
          <AnimatedPath 
            animatedProps={animatedVolProps} 
            d={volatilityPath} 
            stroke={Colors.danger} 
            strokeWidth={2} 
            fill="none" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />

          {/* Data Points and Labels */}
          {points.map((p, i) => (
            <G key={i}>
              <Circle cx={p.x} cy={p.yEnergy} r={4} fill={Colors.background} stroke={Colors.success} strokeWidth={2} />
              <Circle cx={p.x} cy={p.yVolatility} r={3} fill={Colors.danger} />
              <SvgText x={p.x} y={height - 2} fontSize="10" fill={Colors.textSecondary} textAnchor="middle">
                {p.dayLabel}
              </SvgText>
            </G>
          ))}
        </Svg>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 16,
  },
  chartWrapper: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  emptyState: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  legend: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
});
