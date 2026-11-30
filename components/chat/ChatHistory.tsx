import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { MessageSquare, Plus, Trash2, Clock, ChevronRight, X } from 'lucide-react-native';
import Colors from '../../constants/colors';
import { Spacing, BorderRadius, Typography } from '../../constants/theme';
import { useChatStore } from '../../store/chatStore';
import { Card } from '../ui/Card';
import { BlurView } from 'expo-blur';
import { formatDistanceToNow, parseISO } from 'date-fns';

interface ChatHistoryProps {
  onClose: () => void;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  currentId: string | null;
}

export const ChatHistory: React.FC<ChatHistoryProps> = ({ onClose, onSelect, onNewChat, currentId }) => {
  const { sessions, deleteSession } = useChatStore();

  const getSessionTitle = (session: any) => {
    if (session.messages.length > 0) {
      const firstMsg = session.messages.find((m: any) => m.role === 'user');
      return firstMsg ? firstMsg.content : 'New Conversation';
    }
    return 'New Conversation';
  };

  return (
    <View style={styles.container}>
      <BlurView intensity={90} tint="dark" style={StyleSheet.absoluteFill} />
      
      <View style={styles.header}>
        <Text style={styles.title}>Chat History</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={20} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={onNewChat} style={styles.newChatButton}>
        <Card variant="glass" style={styles.newChatCard}>
          <Plus size={20} color={Colors.focus} />
          <Text style={styles.newChatText}>Start New Chat</Text>
        </Card>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {sessions.map((session) => (
          <TouchableOpacity 
            key={session.id} 
            onPress={() => onSelect(session.id)}
            activeOpacity={0.7}
          >
            <Card 
              variant={currentId === session.id ? 'default' : 'glass'} 
              style={[styles.sessionCard, currentId === session.id && styles.activeCard]}
            >
              <View style={styles.sessionInfo}>
                <View style={styles.iconContainer}>
                  <MessageSquare size={16} color={currentId === session.id ? Colors.focus : Colors.textMuted} />
                </View>
                <View style={styles.textContainer}>
                  <Text style={[styles.sessionTitle, currentId === session.id && styles.activeText]} numberOfLines={1}>
                    {getSessionTitle(session)}
                  </Text>
                  <View style={styles.metaRow}>
                    <Clock size={10} color={Colors.textMuted} />
                    <Text style={styles.sessionDate}>
                      {formatDistanceToNow(parseISO(session.startedAt), { addSuffix: true })}
                    </Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity 
                onPress={() => deleteSession(session.id)}
                style={styles.deleteButton}
              >
                <Trash2 size={14} color={Colors.overload} />
              </TouchableOpacity>
            </Card>
          </TouchableOpacity>
        ))}

        {sessions.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No previous chats found.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 11, 0.95)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: Colors.text,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newChatButton: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  newChatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 56,
    borderStyle: 'dashed',
    borderColor: Colors.focus,
    backgroundColor: 'rgba(34, 211, 238, 0.05)',
  },
  newChatText: {
    fontSize: 15,
    fontFamily: 'Inter-Bold',
    color: Colors.focus,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 40,
  },
  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  activeCard: {
    backgroundColor: 'rgba(34, 211, 238, 0.05)',
    borderColor: Colors.focus,
  },
  sessionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  sessionTitle: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  activeText: {
    color: Colors.text,
    fontFamily: 'Inter-Bold',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sessionDate: {
    fontSize: 10,
    fontFamily: 'Inter-Medium',
    color: Colors.textMuted,
  },
  deleteButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: Colors.textMuted,
  }
});
