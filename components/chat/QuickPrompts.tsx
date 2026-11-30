import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { QUICK_PROMPTS } from '../../lib/ai/prompts';
import Colors from '../../constants/colors';

interface QuickPromptsProps { onSelect: (prompt: string) => void; }

export const QuickPrompts: React.FC<QuickPromptsProps> = ({ onSelect }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Suggested Questions</Text>
      <View style={styles.grid}>
        {QUICK_PROMPTS.map((p) => (
          <TouchableOpacity key={p.id} style={styles.chip} onPress={() => onSelect(p.prompt)}>
            <Text style={styles.chipText}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingVertical: 20, alignItems: 'center' },
  title: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary, marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  chip: { backgroundColor: Colors.card, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: Colors.border },
  chipText: { color: Colors.text, fontSize: 14, fontWeight: '600' },
});
