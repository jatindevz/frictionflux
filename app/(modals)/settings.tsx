import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Bell, Info } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSettingsStore } from '../../store/settingsStore';
import { Button } from '../../components/ui/Button';
import Colors from '../../constants/colors';

export default function SettingsModal() {
  const router = useRouter();
  const { settings, updateSettings } = useSettingsStore();

  const toggleNotifications = async () => {
    const newVal = !settings.notifications.enabled;
    updateSettings({ notifications: { ...settings.notifications, enabled: newVal } });
  };

  const renderSection = (title: string, icon: React.ReactNode, children: React.ReactNode) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>{icon}<Text style={styles.sectionTitle}>{title}</Text></View>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );

  const renderSettingRow = (label: string, value: boolean, onToggle: () => void) => (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch value={value} onValueChange={onToggle} trackColor={{ false: Colors.border, true: Colors.primary }} thumbColor={Platform.OS === 'ios' ? '#fff' : value ? Colors.white : '#f4f3f4'} />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><X color={Colors.text} size={24} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderSection('Notifications', <Bell size={20} color={Colors.primary} />, (
          <>
            {renderSettingRow('Enable Reminders', settings.notifications.enabled, toggleNotifications)}
            {renderSettingRow('Meal Reminders', settings.notifications.mealReminders, () => updateSettings({ notifications: { ...settings.notifications, mealReminders: !settings.notifications.mealReminders } }))}
            {renderSettingRow('Workout Reminders', settings.notifications.workoutReminders, () => updateSettings({ notifications: { ...settings.notifications, workoutReminders: !settings.notifications.workoutReminders } }))}
          </>
        ))}
        {renderSection('App Info', <Info size={20} color={Colors.primaryLight} />, (
          <View style={styles.infoContainer}>
            <View style={styles.infoRow}><Text style={styles.infoLabel}>Version</Text><Text style={styles.infoValue}>1.0.0</Text></View>
            <View style={styles.infoRow}><Text style={styles.infoLabel}>Platform</Text><Text style={styles.infoValue}>{Platform.OS.toUpperCase()}</Text></View>
          </View>
        ))}
        <Button title="Reset All Data" variant="outline" onPress={() => Alert.alert('Reset', 'This will permanently delete all your data. Continue?', [{ text: 'Cancel' }, { text: 'Reset', style: 'destructive', onPress: async () => { await AsyncStorage.clear(); router.back(); } }])} style={styles.resetButton} />
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text },
  content: { padding: 16 },
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 },
  sectionContent: { backgroundColor: Colors.card, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  rowLabel: { fontSize: 16, color: Colors.text },
  infoContainer: { padding: 16 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  infoLabel: { fontSize: 14, color: Colors.textSecondary },
  infoValue: { fontSize: 14, color: Colors.text, fontWeight: '600' },
  resetButton: { marginTop: 20 },
});
