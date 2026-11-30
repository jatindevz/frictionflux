import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { CheckCircle2, Circle, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/ui/Button';
import Colors from '../../constants/colors';
import { WORKOUT_SPLIT } from '../../constants/workoutSplit';
import { useFitnessStore } from '../../store/fitnessStore';
import { Exercise } from '../../types/fitness';

export default function WorkoutModal() {
  const router = useRouter();
  const { logWorkout } = useFitnessStore();
  const dayOfWeek = new Date().getDay();
  const todayWorkout = WORKOUT_SPLIT.find(d => d.dayNumber === dayOfWeek);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);

  const toggleExercise = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompletedExercises(prev => prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]);
  };

  const handleFinish = () => {
    if (todayWorkout) { logWorkout(todayWorkout.dayNumber, completedExercises); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); router.back(); }
  };

  if (!todayWorkout) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><X color={Colors.text} size={24} /></TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{todayWorkout.dayName}</Text>
          <Text style={styles.headerSubtitle}>{todayWorkout.theme}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {todayWorkout.isRestDay ? (
          <View style={styles.restDayContainer}>
            <Text style={styles.restDayIcon}>🧘</Text>
            <Text style={styles.restDayTitle}>Recovery Day</Text>
            <Text style={styles.restDayText}>{todayWorkout.restMessage}</Text>
            <Button title="Log Recovery Complete" onPress={handleFinish} style={{ marginTop: 32 }} />
          </View>
        ) : (
          <>
            <View style={styles.statsRow}>
              <View style={styles.statItem}><Text style={styles.statValue}>{todayWorkout.exercises.length}</Text><Text style={styles.statLabel}>Exercises</Text></View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}><Text style={styles.statValue}>{completedExercises.length}</Text><Text style={styles.statLabel}>Completed</Text></View>
            </View>
            <View style={styles.exercisesList}>
              {todayWorkout.exercises.map((ex: Exercise) => (
                <TouchableOpacity key={ex.id} style={[styles.exerciseCard, completedExercises.includes(ex.id) && styles.exerciseCardCompleted]} onPress={() => toggleExercise(ex.id)} activeOpacity={0.7}>
                  <View style={styles.exerciseInfo}>
                    {ex.isMainLift && <Text style={styles.mainLiftTag}>MAIN LIFT</Text>}
                    <Text style={[styles.exerciseName, completedExercises.includes(ex.id) && styles.textCompleted]}>{ex.name}</Text>
                    <Text style={styles.exerciseDetail}>{ex.sets} sets • {ex.reps || 'to failure'} {ex.weight ? `• ${ex.weight}` : ''}</Text>
                  </View>
                  <View style={styles.checkContainer}>
                    {completedExercises.includes(ex.id) ? <CheckCircle2 size={28} color={Colors.success} /> : <Circle size={28} color={Colors.border} />}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
            <Button title="Finish Workout" onPress={handleFinish} disabled={completedExercises.length === 0} style={styles.finishButton} />
            <TouchableOpacity style={styles.dietLinkButton} onPress={() => { router.back(); setTimeout(() => router.push('/diet' as any), 100); }}>
              <Text style={styles.dietLinkText}>View Diet Plan</Text>
            </TouchableOpacity>
          </>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitleContainer: { alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text },
  headerSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  content: { flex: 1, padding: 16 },
  statsRow: { flexDirection: 'row', backgroundColor: Colors.card, borderRadius: 16, padding: 20, marginBottom: 24, alignItems: 'center', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: Colors.primary },
  statLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 4, textTransform: 'uppercase', letterSpacing: 1 },
  statDivider: { width: 1, height: 30, backgroundColor: Colors.border },
  exercisesList: { gap: 12 },
  exerciseCard: { backgroundColor: Colors.card, borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  exerciseCardCompleted: { borderColor: Colors.success + '40', backgroundColor: Colors.success + '05' },
  exerciseInfo: { flex: 1 },
  mainLiftTag: { fontSize: 10, fontWeight: 'bold', color: Colors.warning, marginBottom: 4, letterSpacing: 0.5 },
  exerciseName: { fontSize: 17, fontWeight: '600', color: Colors.text },
  exerciseDetail: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  textCompleted: { textDecorationLine: 'line-through', color: Colors.textSecondary },
  checkContainer: { marginLeft: 16 },
  finishButton: { marginTop: 32 },
  dietLinkButton: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: Colors.primary, alignItems: 'center' },
  dietLinkText: { color: Colors.primary, fontWeight: '600', fontSize: 16 },
  restDayContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  restDayIcon: { fontSize: 64, marginBottom: 24 },
  restDayTitle: { fontSize: 24, fontWeight: 'bold', color: Colors.text, marginBottom: 12 },
  restDayText: { fontSize: 16, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, paddingHorizontal: 40 },
});
