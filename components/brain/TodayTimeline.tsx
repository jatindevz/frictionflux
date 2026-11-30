import Colors from '@/constants/colors';
import { Activity, AlertTriangle, BookHeart, CheckCircle, Dumbbell } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

// Import type inline
interface BrainEvent {
  id: string;
  timestamp: string;
  type: 'habit_positive' | 'habit_negative' | 'emergency' | 'workout' | 'journal' | 'checkin';
  energyDelta: number;
  volatilityDelta: number;
  relatedId?: string;
  // added habitLabel dynamically in the parent
  habitLabel?: string;
}

interface TodayTimelineProps {
  events: BrainEvent[];
}

export const TodayTimeline: React.FC<TodayTimelineProps> = ({ events }) => {
  // Sort events newest first, slice top 5
  const sortedEvents = [...events].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const displayEvents = sortedEvents.slice(0, 5);

  const getEventIcon = (type: BrainEvent['type']) => {
    switch (type) {
      case 'workout': return <Dumbbell size={16} color={Colors.warning} />;
      case 'journal': return <BookHeart size={16} color={Colors.primaryLight} />;
      case 'checkin': return <CheckCircle size={16} color={Colors.info} />;
      case 'emergency': return <AlertTriangle size={16} color={Colors.danger} />;
      case 'habit_positive': return <Activity size={16} color={Colors.success} />;
      case 'habit_negative': return <Activity size={16} color={Colors.danger} />;
      default: return <Activity size={16} color={Colors.textSecondary} />;
    }
  };

  const getDotColor = (energyDelta: number) => {
    if (energyDelta > 0) return Colors.success;
    if (energyDelta < 0) return Colors.danger;
    return Colors.info;
  };

  const getEventTitle = (event: BrainEvent) => {
    if (event.habitLabel) return event.habitLabel;
    switch (event.type) {
      case 'workout': return 'Completed a workout';
      case 'journal': return 'Journal entry saved';
      case 'checkin': return 'Daily Check-in';
      case 'emergency': return 'Emergency Protocol';
      case 'habit_positive': return 'Positive Habit';
      case 'habit_negative': return 'Negative Habit';
      default: return 'Activity Logged';
    }
  };

  if (events.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>TODAY&apos;S TIMELINE</Text>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No activity yet today. Start building your energy!</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TODAY&apos;S TIMELINE</Text>
      <View style={styles.timelineWrapper}>
        <View style={styles.verticalLine} />
        {displayEvents.map((event, index) => {
          const date = new Date(event.timestamp);
          const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const deltaString = event.energyDelta > 0 ? `+${event.energyDelta}` : `${event.energyDelta}`;
          const isPositive = event.energyDelta >= 0;

          return (
            <Animated.View 
              key={event.id} 
              entering={FadeInUp.delay(index * 100).duration(600).springify()}
              style={styles.eventItem}
            >
              <View style={[styles.dot, { backgroundColor: getDotColor(event.energyDelta) }]} />
              <View style={styles.eventCard}>
                <View style={styles.eventHeader}>
                  <Text style={styles.timeText}>{timeString}</Text>
                  <View style={[
                    styles.deltaBadge, 
                    { backgroundColor: isPositive ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)' }
                  ]}>
                    <Text style={[
                      styles.deltaText,
                      { color: isPositive ? Colors.success : Colors.danger }
                    ]}>
                      {deltaString} Energy
                    </Text>
                  </View>
                </View>
                <View style={styles.eventBody}>
                  {getEventIcon(event.type)}
                  <Text style={styles.eventTitle}>{getEventTitle(event)}</Text>
                </View>
              </View>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 16,
  },
  emptyState: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  timelineWrapper: {
    position: 'relative',
    paddingLeft: 12,
  },
  verticalLine: {
    position: 'absolute',
    left: 15,
    top: 8,
    bottom: 8,
    width: 2,
    backgroundColor: Colors.border,
    borderRadius: 1,
  },
  eventItem: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 18,
    marginLeft: -1, // center on line
    marginRight: 16,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  eventCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  timeText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  deltaBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  deltaText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  eventBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eventTitle: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
});
