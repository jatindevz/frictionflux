import Colors from '@/constants/colors';
import { Moon, Sun } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface DayPhaseBannerProps {
  phase: 'DAY' | 'NIGHT';
  lastReset: string;
  streakDays: number;
}

export const DayPhaseBanner: React.FC<DayPhaseBannerProps> = ({
  phase,
  lastReset,
  streakDays,
}) => {
  const [progress, setProgress] = useState(0);
  const isDay = phase === 'DAY';
  const Icon = isDay ? Sun : Moon;
  const accentColor = isDay ? '#FCD34D' : '#60A5FA';

  // Calculate progress based on time of day
  useEffect(() => {
    const calculateProgress = () => {
      const now = new Date();
      const hours = now.getHours();

      if (isDay) {
        const dayStart = 6;
        const dayEnd = 22;
        const dayLength = dayEnd - dayStart;

        if (hours < dayStart) return 0;
        if (hours >= dayEnd) return 100;

        const hoursIntoDay = hours - dayStart;
        const minutes = now.getMinutes();
        const progressValue = ((hoursIntoDay * 60 + minutes) / (dayLength * 60)) * 100;
        return Math.min(100, Math.max(0, progressValue));
      } else {
        const nightStart = 22;
        const nightEnd = 6;
        const nightDuration = (24 - nightStart) + nightEnd;

        let hoursIntoNight: number;
        if (hours >= nightStart) {
          hoursIntoNight = hours - nightStart;
        } else {
          hoursIntoNight = hours + (24 - nightStart);
        }

        const minutes = now.getMinutes();
        const progressValue = ((hoursIntoNight * 60 + minutes) / (nightDuration * 60)) * 100;
        return Math.min(100, Math.max(0, progressValue));
      }
    };

    setProgress(calculateProgress());

    const interval = setInterval(() => {
      setProgress(calculateProgress());
    }, 60000);

    return () => clearInterval(interval);
  }, [isDay]);

  return (
    <View style={styles.container}>
      {/* ✅ Progress bar OVERLAPPED behind content */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressBar,
            {
              backgroundColor: accentColor,
              width: `${progress}%`,  // ✅ Fills left to right
            }
          ]}
        />
      </View>

      {/* Content ON TOP of progress bar */}
      <View style={styles.overlay}>

        <View style={styles.content}>
          <View style={styles.phaseContainer}>
            <Icon size={16} color={accentColor} />
            <Text style={[styles.phaseText, { color: accentColor }]}>
              {phase} PHASE
            </Text>
          </View>

          <View style={styles.streakContainer}>
            <Text style={styles.streakText}>🔥 {streakDays} day streak</Text>
          </View>

          <Text style={styles.resetText}>Since {lastReset}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    height: 48,
    borderRadius: 100,  // Pill shape
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  // ✅ Background progress track (bottom layer)
  progressTrack: {
    ...StyleSheet.absoluteFillObject,  // Fills entire container
    backgroundColor: Colors.card,
  },
  // ✅ Progress fill (overlaps background)
  progressBar: {
    height: '100%',
    opacity: 0.15,  // Subtle fill so text remains readable
  },
  // ✅ Content overlay (top layer)
  overlay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Left accent bar
  leftAccent: {
    width: 4,
    height: '100%',
    justifyContent: 'center',
  },
  accentBar: {
    width: 4,
    height: '100%',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  phaseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  phaseText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  streakContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text,
  },
  resetText: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
});