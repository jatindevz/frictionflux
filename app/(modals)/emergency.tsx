import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useEmergencyStore } from '../../store/emergencyStore';
import Colors from '../../constants/colors';

export default function EmergencyModal() {
  const router = useRouter();
  const { startSession, endSession } = useEmergencyStore();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [stage, setStage] = useState<'countdown' | 'grounding' | 'outcome'>('countdown');
  const [timeLeft, setTimeLeft] = useState(10);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    const id = startSession();
    setSessionId(id);
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timer); setStage('grounding'); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [startSession]);

  const handleOutcome = (outcome: 'survived' | 'relapsed') => {
    if (sessionId) {
      endSession(sessionId, outcome);
      Haptics.notificationAsync(outcome === 'survived' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {stage === 'countdown' && (
          <View style={styles.centered}>
            <Text style={styles.warningText}>STOP.</Text>
            <Text style={styles.subText}>The urge will pass.</Text>
            <View style={styles.circle}><Text style={styles.countdownNumber}>{timeLeft}</Text></View>
          </View>
        )}
        {stage === 'grounding' && (
          <View style={styles.centered}>
            <Text style={styles.titleText}>Breathe & Ground</Text>
            <Text style={styles.groundingText}>Name 5 things you can see.</Text>
            <Text style={styles.groundingText}>Name 4 things you can feel.</Text>
            <Text style={styles.groundingText}>Name 3 things you can hear.</Text>
            <Text style={styles.groundingText}>Name 2 things you can smell.</Text>
            <Text style={styles.groundingText}>Name 1 thing you can taste.</Text>
            <TouchableOpacity style={styles.nextButton} onPress={() => setStage('outcome')}>
              <Text style={styles.nextButtonText}>I&apos;m Ready</Text>
            </TouchableOpacity>
          </View>
        )}
        {stage === 'outcome' && (
          <View style={styles.centered}>
            <Text style={styles.titleText}>Are you okay?</Text>
            <Text style={styles.subText}>Be honest. Your data helps you.</Text>
            <TouchableOpacity style={[styles.outcomeButton, styles.survivedButton]} onPress={() => handleOutcome('survived')}>
              <Text style={styles.survivedText}>I Survived the Urge</Text>
              <Text style={styles.outcomeSubtext}>+15 Energy • -20 Volatility</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.outcomeButton, styles.relapsedButton]} onPress={() => handleOutcome('relapsed')}>
              <Text style={styles.relapsedText}>I Relapsed</Text>
              <Text style={styles.outcomeSubtext}>-30 Energy • +40 Volatility</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  centered: { alignItems: 'center' },
  warningText: { fontSize: 48, fontWeight: '900', color: Colors.danger, letterSpacing: 4, marginBottom: 8 },
  titleText: { fontSize: 32, fontWeight: 'bold', color: Colors.text, marginBottom: 16, textAlign: 'center' },
  subText: { fontSize: 18, color: Colors.textSecondary, marginBottom: 40, textAlign: 'center' },
  circle: { width: 200, height: 200, borderRadius: 100, borderWidth: 4, borderColor: Colors.danger, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  countdownNumber: { fontSize: 72, fontWeight: 'bold', color: Colors.white },
  groundingText: { fontSize: 18, color: Colors.white, marginBottom: 16, textAlign: 'center', opacity: 0.9 },
  nextButton: { marginTop: 40, backgroundColor: Colors.primary, paddingHorizontal: 40, paddingVertical: 16, borderRadius: 30 },
  nextButtonText: { color: Colors.white, fontSize: 18, fontWeight: 'bold' },
  outcomeButton: { width: '100%', padding: 24, borderRadius: 16, marginBottom: 16, alignItems: 'center', borderWidth: 2 },
  survivedButton: { borderColor: Colors.success, backgroundColor: Colors.success + '10' },
  relapsedButton: { borderColor: Colors.danger, backgroundColor: Colors.danger + '10', marginTop: 24 },
  survivedText: { color: Colors.success, fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  relapsedText: { color: Colors.danger, fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  outcomeSubtext: { color: Colors.textSecondary, fontSize: 14 },
});
