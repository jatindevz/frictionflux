import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Platform, Keyboard } from 'react-native';
import { Send, Zap } from 'lucide-react-native';
import Colors from '../../constants/colors';
import { Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Card } from '../ui/Card';
import * as Haptics from 'expo-haptics';

interface ChatInputProps { onSend: (message: string) => void; disabled?: boolean; }

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, disabled }) => {
  const [text, setText] = useState('');
  
  const handleSend = () => { 
    if (text.trim()) { 
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onSend(text.trim()); 
      setText(''); 
      Keyboard.dismiss();
    } 
  };

  return (
    <View style={styles.outerContainer}>
      <Card variant="glass" padding="none" style={styles.container}>
        <TextInput 
          style={styles.input} 
          placeholder="Ask FrictionFlux AI..." 
          placeholderTextColor={Colors.textMuted} 
          value={text} 
          onChangeText={setText} 
          multiline 
          editable={!disabled} 
        />
        <TouchableOpacity 
          onPress={handleSend} 
          disabled={!text.trim() || disabled} 
          style={[styles.sendButton, (!text.trim() || disabled) && styles.sendButtonDisabled]}
        >
          <Zap size={18} color={text.trim() ? Colors.focus : Colors.textMuted} />
        </TouchableOpacity>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    paddingTop: Spacing.md,
    backgroundColor: 'transparent',
  },
  container: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingRight: 8,
    minHeight: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  input: { 
    flex: 1, 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    color: Colors.text, 
    fontSize: 15,
    fontFamily: 'Inter-Medium',
    maxHeight: 120,
  },
  sendButton: { 
    width: 40, 
    height: 40, 
    borderRadius: 12, 
    alignItems: 'center', 
    justifyContent: 'center',
    backgroundColor: 'rgba(34, 211, 238, 0.1)',
  },
  sendButtonDisabled: { 
    backgroundColor: 'transparent',
  },
});
