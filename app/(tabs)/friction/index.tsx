import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmergencyTrigger } from '../../../components/emergency/EmergencyTrigger';
import { CheckinCard } from '../../../components/tools/CheckinCard';
import { FitnessCard } from '../../../components/tools/FitnessCard';
import { JournalCard } from '../../../components/tools/JournalCard';
import Colors from '../../../constants/colors';

export default function FrictionTab() {
  return (
    <View style={styles.safeArea}>
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle}>FRICTION</Text>
        <Text style={styles.headerSubtitle}>Emergency Intervention</Text>
        
        <View style={styles.triggerContainer}>
          <EmergencyTrigger />
        </View>
        
        <View style={styles.toolsContainer}>
          <Text style={styles.sectionTitle}>Wellness Tools</Text>
          <Text style={styles.sectionSubtitle}>Select a tool to redirect your energy</Text>
          
          <CheckinCard />
          <FitnessCard />
          <JournalCard />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  content: { padding: 16 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: Colors.text },
  headerSubtitle: { fontSize: 14, color: Colors.textSecondary, marginBottom: 24 },
  triggerContainer: { alignItems: 'center', marginVertical: 40 },
  toolsContainer: { marginTop: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.text },
  sectionSubtitle: { fontSize: 14, color: Colors.textSecondary, marginBottom: 16 },
});
