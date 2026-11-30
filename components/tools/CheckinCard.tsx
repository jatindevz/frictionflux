import { router } from 'expo-router';
import { CalendarCheck, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Colors from '../../constants/colors';
import { useCheckinStore } from '../../store/checkinStore';
import { Card } from '../ui/Card';

export const CheckinCard = () => {
  const { checkins } = useCheckinStore();
  const today = new Date().toISOString().split('T')[0];
  const todayCheckin = checkins.find(c => c.date === today);
  const isCompleted = Boolean(todayCheckin);

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={() => router.push('/checkin' as any)}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <CalendarCheck size={20} color={Colors.success} />
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Daily Check-in</Text>
            <Text style={styles.subtitle}>
              {isCompleted
                ? todayCheckin?.intention
                  ? `Today's intention: ${todayCheckin.intention}`
                  : 'Morning intention set'
                : 'Set your daily intention'}
            </Text>
          </View>
          {isCompleted ? (
            <View style={styles.completedBadge}>
              <Text style={styles.completedText}>Done</Text>
            </View>
          ) : (
            <ChevronRight size={20} color={Colors.textSecondary} />
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.success + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  completedBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  completedText: {
    color: Colors.success,
    fontSize: 12,
    fontWeight: 'bold',
  },
});
