import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, Platform, TouchableOpacity, Modal } from 'react-native';
import { ChatContainer } from '../../../components/chat/ChatContainer';
import { ChatHistory } from '../../../components/chat/ChatHistory';
import Colors from '../../../constants/colors';
import { useAI } from '../../../hooks/useAI';
import { buildAIContext } from '../../../lib/ai/context-builder';
import { formatContextForAI } from '../../../lib/ai/prompts';
import { useChatStore } from '../../../store/chatStore';
import { ChatMessage } from '../../../types/chat';
import { randomUUID } from '../../../lib/uuid';
import { Spacing, Typography, BorderRadius } from '../../../constants/theme';
import { Bot, Sparkles, History, Plus } from 'lucide-react-native';
import { BlurView } from 'expo-blur';

export default function ChatTab() {
  const { 
    sessions, 
    activeSessionId, 
    createSession, 
    addMessage, 
    initialize,
    setActiveSession
  } = useChatStore();
  
  const { sendMessage, isLoading } = useAI();
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(activeSessionId);
  const [showHistory, setShowHistory] = useState(false);
  const hasCreatedSession = useRef(false);

  useEffect(() => {
    initialize(); // Ensure legacy IDs are migrated
  }, []);

  useEffect(() => {
    // Keep internal state in sync with store's active session
    setCurrentSessionId(activeSessionId);
  }, [activeSessionId]);

  useEffect(() => {
    if (!currentSessionId && !hasCreatedSession.current) {
      hasCreatedSession.current = true;
      const context = buildAIContext();
      const id = createSession(formatContextForAI(context));
      setCurrentSessionId(id);
    }
  }, [currentSessionId, createSession]);

  const activeSession = sessions.find(s => s.id === currentSessionId);
  const messages = activeSession?.messages || [];

  const handleSendMessage = async (text: string) => {
    if (!currentSessionId) return;
    const userMsg: ChatMessage = {
      id: randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    addMessage(currentSessionId, userMsg);
    const aiMsg = await sendMessage(text);
    addMessage(currentSessionId, aiMsg);
  };

  const handleQuickPrompt = (prompt: string) => { handleSendMessage(prompt); };

  const handleNewChat = () => {
    const context = buildAIContext();
    const id = createSession(formatContextForAI(context));
    setCurrentSessionId(id);
    setShowHistory(false);
  };

  const handleSelectSession = (id: string) => {
    setActiveSession(id);
    setCurrentSessionId(id);
    setShowHistory(false);
  };

  return (
    <View style={styles.container}>
      {/* Premium Header */}
      <View style={styles.headerContainer}>
        {Platform.OS === 'ios' && <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />}
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => setShowHistory(true)} style={styles.iconButton}>
            <History size={20} color={Colors.textMuted} />
          </TouchableOpacity>
          
          <View style={styles.aiInfo}>
            <View style={styles.iconBox}>
              <Bot size={20} color={Colors.focus} />
              <View style={styles.onlineStatus} />
            </View>
            <View>
              <Text style={styles.headerTitle}>FrictionFlux AI</Text>
              <View style={styles.statusRow}>
                <Sparkles size={10} color={Colors.stable} />
                <Text style={styles.headerStatus}>STATE AWARE</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity onPress={handleNewChat} style={styles.iconButton}>
            <Plus size={20} color={Colors.focus} />
          </TouchableOpacity>
        </View>
      </View>

      <ChatContainer 
        messages={messages}
        isTyping={isLoading}
        onSendMessage={handleSendMessage}
        onQuickPrompt={handleQuickPrompt}
      />

      <Modal
        visible={showHistory}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowHistory(false)}
      >
        <ChatHistory 
          onClose={() => setShowHistory(false)}
          onSelect={handleSelectSession}
          onNewChat={handleNewChat}
          currentId={currentSessionId}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerContainer: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Platform.OS === 'ios' ? 'transparent' : Colors.background,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
  },
  aiInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(34, 211, 238, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  onlineStatus: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.stable,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: Colors.text,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerStatus: {
    fontSize: 9,
    fontFamily: 'Inter-Bold',
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
});
