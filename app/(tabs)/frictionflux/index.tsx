import Colors from '@/constants/colors';
import { useRouter } from 'expo-router';
import { Settings, Zap, Shield, Target, Plus, ChevronRight } from 'lucide-react-native';
import React, { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';
import Animated, { FadeInUp, FadeInRight, FadeInDown } from 'react-native-reanimated';

import { BrainMetrics } from '@/components/brain/BrainMetrics';
import { BrainOrb } from '@/components/brain/BrainOrb';
import { COMBSection } from '@/components/brain/COMBSection';
import { QuickActions } from '@/components/brain/QuickActions';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spacing, Typography, BorderRadius } from '@/constants/theme';

import { useCOMB } from '@/hooks/useCOMB';
import { useBrainStore } from '@/store/brainStore';
import { useCheckinStore } from '@/store/checkinStore';
import { useEmergencyStore } from '@/store/emergencyStore';

export default function FrictionFluxTab() {
  const router = useRouter();

  // Stores
  const { energy, volatility, momentum, phase, history, checkAndResetDay } = useBrainStore();
  const { checkins } = useCheckinStore();
  const { sessions } = useEmergencyStore();
  
  const combScores = useCOMB();

  useEffect(() => {
    checkAndResetDay();
  }, [checkAndResetDay]);

  const streakDays = useMemo(() => {
    const relapses = sessions.filter(s => s.outcome === 'relapsed');
    if (relapses.length === 0) {
      return history.length > 0 ? history.length : 0;
    }
    const lastRelapseDate = new Date(relapses[0].endedAt || relapses[0].startedAt);
    const msSince = new Date().getTime() - lastRelapseDate.getTime();
    return Math.floor(msSince / (1000 * 60 * 60 * 24));
  }, [sessions, history]);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayCheckin = useMemo(
    () => checkins.find(c => c.date === todayStr),
    [checkins, todayStr]
  );

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <Animated.View entering={FadeInDown.duration(600).springify()} style={styles.header}>
          <View>
            <Text style={styles.greeting}>SYSTEM OPERATIONAL</Text>
            <Text style={styles.title}>FrictionFlux</Text>
          </View>
          <TouchableOpacity 
            onPress={() => router.push('/settings' as any)}
            style={styles.iconButton}
          >
            <Settings size={20} color={Colors.text} />
          </TouchableOpacity>
        </Animated.View>

        {/* Hero Bento Section: BrainOrb (Large) */}
        <Animated.View entering={FadeInUp.delay(100).duration(800).springify()} style={styles.heroSection}>
          <Card variant="glass" intensity={15} style={styles.heroCard}>
            <BrainOrb energy={energy} volatility={volatility} size={240} />
          </Card>
        </Animated.View>

        {/* Metrics Bento Row */}
        <View style={styles.section}>
          <BrainMetrics energy={energy} volatility={volatility} momentum={momentum} />
        </View>

        {/* Mid-Grid Bento: Streak + Intention */}
        <View style={styles.bentoGrid}>
          <Animated.View entering={FadeInRight.delay(200).duration(600).springify()} style={styles.bentoLeft}>
             <Card variant="glass" padding="lg" style={styles.fullHeightCard}>
               <View style={styles.bentoHeader}>
                 <Shield size={16} color={Colors.stable} />
                 <Text style={styles.bentoTitle}>STREAK</Text>
               </View>
               <View style={styles.streakContent}>
                 <Text style={styles.streakValue}>{streakDays}</Text>
                 <Text style={styles.streakLabel}>DAYS</Text>
               </View>
               <Text style={styles.streakSub}>{phase.toUpperCase()}</Text>
             </Card>
          </Animated.View>

          <Animated.View entering={FadeInRight.delay(300).duration(600).springify()} style={styles.bentoRight}>
             <Card variant="default" padding="lg" style={styles.fullHeightCard}>
                <View style={styles.bentoHeader}>
                  <Target size={16} color={Colors.focus} />
                  <Text style={styles.bentoTitle}>INTENTION</Text>
                </View>
                <Text style={styles.intentionText} numberOfLines={3}>
                  {todayCheckin?.intention || "Define your focus for today in the morning check-in."}
                </Text>
                <TouchableOpacity 
                  onPress={() => router.push('/(modals)/checkin')}
                  style={styles.intentionButton}
                >
                  <Text style={styles.intentionButtonText}>UPDATE</Text>
                  <ChevronRight size={14} color={Colors.focus} />
                </TouchableOpacity>
             </Card>
          </Animated.View>
        </View>

        {/* Quick Actions Bento */}
        <Animated.View entering={FadeInUp.delay(400).duration(600).springify()} style={styles.section}>
          <QuickActions />
        </Animated.View>

        {/* COMB Diagnostic Bento (Redesigned) */}
        <View style={styles.section}>
          {combScores && <COMBSection scores={combScores} />}
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  greeting: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: Colors.text,
    letterSpacing: -1,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  heroSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  heroCard: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    letterSpacing: 1.5,
  },
  habitGrid: {
    paddingHorizontal: Spacing.lg,
  },
  bentoGrid: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.lg,
    height: 160,
  },
  bentoLeft: {
    flex: 0.4,
  },
  bentoRight: {
    flex: 0.6,
  },
  fullHeightCard: {
    flex: 1,
  },
  bentoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.md,
  },
  bentoTitle: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  streakContent: {
    flex: 1,
    justifyContent: 'center',
  },
  streakValue: {
    fontSize: 42,
    fontFamily: 'Inter-Bold',
    color: Colors.text,
    lineHeight: 48,
  },
  streakLabel: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    marginTop: -4,
  },
  streakSub: {
    fontSize: 9,
    fontFamily: 'Inter-Bold',
    color: Colors.stable,
    marginTop: 8,
  },
  intentionText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: Colors.textSecondary,
    lineHeight: 20,
    flex: 1,
  },
  intentionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  intentionButtonText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.focus,
  },
  bottomSpace: {
    height: 80,
  }
});
