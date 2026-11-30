import Colors from '@/constants/colors';
import React, { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  SharedValue,
  useAnimatedProps,
  useSharedValue,
  withSpring,
  FadeInDown,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Polygon, Text as SvgText, G } from 'react-native-svg';
import { Card } from '../ui/Card';
import { Typography, Spacing, BorderRadius } from '@/constants/theme';

interface COMBScores {
  physicalCapability: number;
  psychologicalCapability: number;
  physicalOpportunity: number;
  socialOpportunity: number;
  reflectiveMotivation: number;
  automaticMotivation: number;
  overall: number;
  weakest: string;
  diagnosis: string;
  lastCalculated: number;
}

interface COMBSectionProps {
  scores: COMBScores;
}

const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const AnimatedVertex: React.FC<{
  sharedValue: SharedValue<number>;
  index: number;
  total: number;
  radius: number;
  center: number;
  color: string;
}> = ({ sharedValue, index, total, radius, center, color }: {
  sharedValue: SharedValue<number>;
  index: number;
  total: number;
  radius: number;
  center: number;
  color: string;
}) => {
    const getCoords = (value: number, idx: number, t: number, r: number) => {
      'worklet';
      const angle = (Math.PI * 2 * idx) / t - Math.PI / 2;
      const distance = (value / 100) * r;
      return {
        x: center + Math.cos(angle) * distance,
        y: center + Math.sin(angle) * distance,
      };
    };

    const vertexProps = useAnimatedProps(() => {
      const { x, y } = getCoords(sharedValue.value, index, total, radius);
      return { cx: x, cy: y };
    });

    return (
      <AnimatedCircle
        animatedProps={vertexProps}
        r={3}
        fill={color}
      />
    );
  };

const LABELS = [
  'PHY CAP',
  'PSY CAP',
  'PHY OPP',
  'SOC OPP',
  'REF MOT',
  'AUT MOT',
];

const getActionSuggestion = (weakest: string) => {
  if (weakest.includes('Physical Capability')) return 'Try a short physical movement to build capacity.';
  if (weakest.includes('Psychological Capability')) return 'Practice a 5-min focus exercise.';
  if (weakest.includes('Physical Opportunity')) return 'Adjust your environment to lower friction.';
  if (weakest.includes('Social Opportunity')) return 'Connect with your accountability system.';
  if (weakest.includes('Reflective Motivation')) return 'Reconnect with your core values.';
  if (weakest.includes('Automatic Motivation')) return 'Review your habit triggers.';
  return 'Take a moment for a mindful check-in.';
};

export const COMBSection: React.FC<COMBSectionProps> = ({ scores }: COMBSectionProps) => {
  const size = 220;
  const center = size / 2;
  const radius = (size - 80) / 2;

  const targetValues = useMemo(
    () => [
      scores.physicalCapability,
      scores.psychologicalCapability,
      scores.physicalOpportunity,
      scores.socialOpportunity,
      scores.reflectiveMotivation,
      scores.automaticMotivation,
    ],
    [scores]
  );

  const av0 = useSharedValue(0);
  const av1 = useSharedValue(0);
  const av2 = useSharedValue(0);
  const av3 = useSharedValue(0);
  const av4 = useSharedValue(0);
  const av5 = useSharedValue(0);
  const animatedValues = useMemo(
    () => [av0, av1, av2, av3, av4, av5],
    [av0, av1, av2, av3, av4, av5]
  );

  useEffect(() => {
    targetValues.forEach((val, i) => {
      animatedValues[i].value = withSpring(val, { damping: 15 });
    });
  }, [targetValues, animatedValues]);

  const getCoordinates = (value: number, index: number, total: number, r: number) => {
    'worklet';
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const distance = (value / 100) * r;
    return {
      x: center + Math.cos(angle) * distance,
      y: center + Math.sin(angle) * distance,
    };
  };

  const animatedPolygonProps = useAnimatedProps(() => {
    const points = animatedValues.map((av, index) => {
      const { x, y } = getCoordinates(av.value, index, 6, radius);
      return `${x},${y}`;
    }).join(' ');

    return { points };
  });

  return (
    <Animated.View entering={FadeInDown.delay(400).duration(800)} style={styles.container}>
      <Card variant="glass" padding="xl" style={styles.card}>
        <View style={styles.header}>
          <View>
            <Text style={styles.micro}>BEHAVIORAL ENGINE</Text>
            <Text style={styles.title}>Neural Profile</Text>
          </View>
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreText}>{Math.round(scores.overall)}</Text>
          </View>
        </View>

        <View style={styles.chartWrapper}>
          <View style={styles.radarContainer}>
            <Svg width={size} height={size}>
              <G opacity={0.3}>
                {[25, 50, 75, 100].map((level) => {
                  const points = Array.from({ length: 6 }).map((_, i) => {
                    const { x, y } = getCoordinates(level, i, 6, radius);
                    return `${x},${y}`;
                  }).join(' ');
                  return (
                    <Polygon
                      key={level}
                      points={points}
                      stroke={Colors.textMuted}
                      strokeWidth={0.5}
                      fill="none"
                    />
                  );
                })}
              </G>

              {LABELS.map((label, i) => {
                const { x, y } = getCoordinates(125, i, 6, radius);
                return (
                  <SvgText
                    key={label}
                    x={x}
                    y={y + 3}
                    fontSize="8"
                    fill={Colors.textMuted}
                    textAnchor="middle"
                    fontFamily="Inter-Bold"
                  >
                    {label}
                  </SvgText>
                );
              })}

              <AnimatedPolygon
                animatedProps={animatedPolygonProps}
                fill={`${Colors.focus}20`}
                stroke={Colors.focus}
                strokeWidth={1.5}
              />

              {animatedValues.map((av, index) => (
                <AnimatedVertex
                  key={index}
                  sharedValue={av}
                  index={index}
                  total={6}
                  radius={radius}
                  center={center}
                  color={Colors.focus}
                />
              ))}
            </Svg>
          </View>

          <View style={styles.details}>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>WEAKEST LINK</Text>
              <Text style={styles.infoValue} numberOfLines={1}>{scores.weakest.toUpperCase()}</Text>
            </View>

            <View style={[styles.infoBox, styles.marginTop]}>
              <Text style={[styles.infoLabel, { color: Colors.stable }]}>ACTION ITEM</Text>
              <Text style={styles.suggestionText}>{getActionSuggestion(scores.weakest)}</Text>
            </View>
          </View>
        </View>
      </Card>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
  },
  card: {
    minHeight: 280,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  micro: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: 2,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  scoreBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    color: Colors.focus,
    fontFamily: 'Inter-Bold',
    fontSize: 18,
  },
  chartWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radarContainer: {
    marginLeft: -Spacing.lg,
  },
  details: {
    flex: 1,
    paddingLeft: Spacing.sm,
  },
  infoBox: {
    gap: 4,
  },
  marginTop: {
    marginTop: Spacing.lg,
  },
  infoLabel: {
    fontSize: 9,
    fontFamily: 'Inter-Bold',
    color: Colors.overload,
    letterSpacing: 1,
  },
  infoValue: {
    fontSize: 12,
    fontFamily: 'Inter-Bold',
    color: Colors.text,
  },
  suggestionText: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});
