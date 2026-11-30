import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ChatMessage } from '../../types/chat';
import Colors from '../../constants/colors';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import Animated, { FadeInUp, FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { Card } from '../ui/Card';

import { Zap, Info, TrendingUp, AlertCircle } from 'lucide-react-native';

interface MessageBubbleProps { message: ChatMessage; }

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const metadata = message.metadata;
  
  return (
    <Animated.View 
      entering={isUser ? FadeInRight.duration(400) : FadeInLeft.duration(400)}
      style={[styles.container, isUser ? styles.userContainer : styles.aiContainer]}
    >
      <Card 
        variant={isUser ? 'default' : 'glass'} 
        padding="md" 
        style={[
          styles.bubble, 
          isUser ? styles.userBubble : styles.aiBubble
        ]}
      >
        <Text style={[styles.text, isUser ? styles.userText : styles.aiText]}>
          {message.content}
        </Text>
      </Card>

      {/* Metadata Insight Card */}
      {!isUser && metadata && (
        <Card variant="glass" padding="sm" style={styles.insightCard}>
          <View style={styles.insightHeader}>
            <Zap size={14} color={Colors.focus} />
            <Text style={styles.insightTitle}>
              {metadata.insightType?.toUpperCase() || 'AI INSIGHT'}
            </Text>
          </View>
          {metadata.actionSuggested && (
            <Text style={styles.actionText}>{metadata.actionSuggested}</Text>
          )}
        </Card>
      )}

      <Text style={styles.timestamp}>
        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: { 
    marginBottom: Spacing.md, 
    maxWidth: '85%' 
  },
  userContainer: { 
    alignSelf: 'flex-end', 
    alignItems: 'flex-end' 
  },
  aiContainer: { 
    alignSelf: 'flex-start', 
    alignItems: 'flex-start' 
  },
  bubble: { 
    borderRadius: BorderRadius.lg,
  },
  userBubble: { 
    backgroundColor: Colors.surfaceElevated,
    borderBottomRightRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  aiBubble: { 
    borderBottomLeftRadius: 4, 
  },
  text: { 
    fontSize: 15, 
    lineHeight: 22,
    fontFamily: 'Inter-Medium',
  },
  userText: { 
    color: Colors.text,
  },
  aiText: { 
    color: Colors.text,
  },
  timestamp: { 
    fontSize: 9, 
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted, 
    marginTop: 4,
    paddingHorizontal: 4,
  },
  insightCard: {
    marginTop: 8,
    borderLeftWidth: 3,
    borderLeftColor: Colors.focus,
    backgroundColor: 'rgba(34, 211, 238, 0.03)',
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  insightTitle: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: Colors.focus,
    letterSpacing: 1,
  },
  actionText: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});
