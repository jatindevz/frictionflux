import React from 'react';
import { View, FlatList, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { MessageBubble } from './MessageBubble';
import { QuickPrompts } from './QuickPrompts';
import { ChatInput } from './ChatInput';
import { ChatMessage } from '../../types/chat';
import Colors from '../../constants/colors';
import { Spacing } from '../../constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ChatContainerProps {
  messages: ChatMessage[];
  isTyping: boolean;
  onSendMessage: (message: string) => void;
  onQuickPrompt: (prompt: string) => void;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({ messages, isTyping, onSendMessage, onQuickPrompt }) => {
  const flatListRef = React.useRef<FlatList>(null);
  const insets = useSafeAreaInsets();

  React.useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => { flatListRef.current?.scrollToEnd({ animated: true }); }, 100);
    }
  }, [messages.length, isTyping]);

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MessageBubble message={item} />}
        contentContainerStyle={[
          styles.messagesList,
          { paddingBottom: isTyping ? 20 : 10 }
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={messages.length === 0 ? <QuickPrompts onSelect={onQuickPrompt} /> : null}
        ListFooterComponent={isTyping ? (
          <View style={styles.typingContainer}>
            <ActivityIndicator size="small" color={Colors.focus} />
          </View>
        ) : null}
      />
      <ChatInput onSend={onSendMessage} disabled={isTyping} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: Colors.background 
  },
  messagesList: { 
    padding: Spacing.lg, 
    flexGrow: 1 
  },
  typingContainer: { 
    paddingVertical: Spacing.md, 
    alignItems: 'flex-start' 
  },
});
