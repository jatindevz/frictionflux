import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/ui/Button';
import Colors from '../../constants/colors';
import { useCheckinStore } from '../../store/checkinStore';

export default function CheckinModal() {
  const router = useRouter();
  const today = new Date().toISOString().split('T')[0];
  const { addCheckin, checkins } = useCheckinStore();
  const todayCheckin = checkins.find(c => c.date === today);
  const [mood, setMood] = useState(3);
  const [intention, setIntention] = useState('');
  const [gratitude, setGratitude] = useState(['', '', '']);

  const handleGratitudeChange = (text: string, index: number) => {
    const newG = [...gratitude]; newG[index] = text; setGratitude(newG);
  };

  const handleSubmit = () => {
    addCheckin({ mood, energy: 7, intention, gratitude: gratitude.filter(g => g.trim() !== '') });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}><X color={Colors.text} size={24} /></TouchableOpacity>
          <Text style={styles.headerTitle}>Daily Check-in</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {todayCheckin ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Today&apos;s check-in</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Mood</Text>
              <Text style={styles.detailValue}>{['😫', '😕', '😐', '😊', '🤩'][todayCheckin.mood - 1]}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Intention</Text>
              <Text style={styles.detailValue}>{todayCheckin.intention || 'No intention set'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Gratitude</Text>
              <View style={styles.gratitudeList}>
                {todayCheckin.gratitude.map((item, index) => (
                  <Text key={index} style={styles.gratitudeItem}>• {item}</Text>
                ))}
              </View>
            </View>
            <Button title="Close" onPress={() => router.back()} style={styles.submitButton} />
          </View>
        ) : (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>How are you feeling?</Text>
              <View style={styles.moodContainer}>
                {[1, 2, 3, 4, 5].map((m) => (
                  <TouchableOpacity key={m} style={[styles.moodItem, mood === m && styles.moodItemSelected]} onPress={() => setMood(m)}>
                    <Text style={styles.moodEmoji}>{['😫', '😕', '😐', '😊', '🤩'][m-1]}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Today&apos;s Intention</Text>
              <TextInput style={styles.input} placeholder="What is your focus for today?" placeholderTextColor={Colors.textSecondary} value={intention} onChangeText={setIntention} multiline />
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Three things I&apos;m grateful for:</Text>
              {gratitude.map((g, i) => (
                <TextInput key={i} style={[styles.input, { marginBottom: 12 }]} placeholder={`${i + 1}. ...`} placeholderTextColor={Colors.textSecondary} value={g} onChangeText={(text) => handleGratitudeChange(text, i)} />
              ))}
            </View>
            <Button title="Complete Check-in" onPress={handleSubmit} style={styles.submitButton} />
            <View style={{ height: 40 }} />
          </>
        )}
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text },
  content: { flex: 1, padding: 16 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 16 },
  moodContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  moodItem: { width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  moodItemSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary + '10' },
  moodEmoji: { fontSize: 28 },
  input: { backgroundColor: Colors.card, borderRadius: 12, padding: 16, color: Colors.text, fontSize: 16, minHeight: 56 },
  detailRow: { marginBottom: 20 },
  detailLabel: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  detailValue: { fontSize: 15, color: Colors.textSecondary, lineHeight: 22 },
  gratitudeList: { paddingLeft: 12 },
  gratitudeItem: { fontSize: 15, color: Colors.textSecondary, marginBottom: 8 },
  submitButton: { marginTop: 20 },
});
