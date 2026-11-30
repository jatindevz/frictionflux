import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '../../constants/colors';
import { EMOTIONS, TRIGGERS } from '../../constants/emotions';
import { useJournalStore } from '../../store/journalStore';

export default function JournalModal() {
  const router = useRouter();
  const { addEntry } = useJournalStore();
  const [text, setText] = useState('');
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [selectedTrigger, setSelectedTrigger] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!text.trim()) return;
    addEntry({ freeText: text, feeling: selectedEmotion || 'neutral', trigger: selectedTrigger || undefined, tags: [] });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}><X color={Colors.text} size={24} /></TouchableOpacity>
          <Text style={styles.headerTitle}>Journal Entry</Text>
          <TouchableOpacity onPress={handleSubmit} disabled={!text.trim()}>
            <Text style={[styles.saveText, !text.trim() && { opacity: 0.5 }]}>Save</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>How are you feeling?</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {EMOTIONS.map((e) => (
              <TouchableOpacity key={e.value} style={[styles.emotionChip, selectedEmotion === e.value && styles.emotionChipSelected]} onPress={() => setSelectedEmotion(e.value)}>
                <Text style={styles.emotionEmoji}>{e.icon}</Text>
                <Text style={[styles.emotionLabel, selectedEmotion === e.value && styles.emotionLabelSelected]}>{e.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Primary trigger? (Optional)</Text>
          <View style={styles.triggerContainer}>
            {TRIGGERS.map((t) => (
              <TouchableOpacity key={t.value} style={[styles.triggerChip, selectedTrigger === t.value && styles.triggerChipSelected]} onPress={() => setSelectedTrigger(t.value === selectedTrigger ? null : t.value)}>
                <Text style={[styles.triggerLabel, selectedTrigger === t.value && styles.triggerLabelSelected]}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.inputSection}>
          <TextInput style={styles.textInput} placeholder="What's on your mind? Be honest..." placeholderTextColor={Colors.textSecondary} value={text} onChangeText={setText} multiline autoFocus />
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text },
  saveText: { color: Colors.primary, fontWeight: 'bold', fontSize: 16 },
  content: { flex: 1 },
  section: { marginTop: 24, paddingHorizontal: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  emotionChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, marginRight: 10, borderWidth: 1, borderColor: Colors.border },
  emotionChipSelected: { backgroundColor: Colors.primary + '15', borderColor: Colors.primary },
  emotionEmoji: { fontSize: 18, marginRight: 8 },
  emotionLabel: { color: Colors.textSecondary, fontWeight: '600' },
  emotionLabelSelected: { color: Colors.primary },
  triggerContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  triggerChip: { backgroundColor: Colors.card, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: Colors.border },
  triggerChipSelected: { backgroundColor: Colors.primaryLight + '15', borderColor: Colors.primaryLight },
  triggerLabel: { color: Colors.textSecondary, fontSize: 13, fontWeight: '500' },
  triggerLabelSelected: { color: Colors.primaryLight },
  inputSection: { marginTop: 32, paddingHorizontal: 16, flex: 1 },
  textInput: { fontSize: 18, color: Colors.text, lineHeight: 28, minHeight: 200, textAlignVertical: 'top' },
});
