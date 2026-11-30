import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { PenLine, ChevronRight } from 'lucide-react-native';
import { router } from 'expo-router';
import { Card } from '../ui/Card';
import { useJournalStore } from '../../store/journalStore';
import Colors from '../../constants/colors';

export const JournalCard = () => {
  const { entries } = useJournalStore();
  const today = new Date().toISOString().split('T')[0];
  const todayEntry = entries.find(e => e.timestamp.startsWith(today));

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={() => router.push('/journal' as any)}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <PenLine size={20} color={Colors.primaryLight} />
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Journal</Text>
            <Text style={styles.subtitle}>
              {todayEntry ? 'Reflection logged' : 'Reflect on your energy'}
            </Text>
          </View>
          <ChevronRight size={20} color={Colors.textSecondary} />
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { marginBottom: 12, borderLeftWidth: 4, borderLeftColor: Colors.primaryLight },
  header: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primaryLight + '20', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  titleContainer: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
});
