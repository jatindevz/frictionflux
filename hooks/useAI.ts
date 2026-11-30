import { useCallback, useState } from 'react';
import { buildAIContext } from '../lib/ai/context-builder';
import { randomUUID } from '../lib/uuid';
import { SYSTEM_PROMPT, formatContextForAI } from '../lib/ai/prompts';
import { ChatMessage } from '../types/chat';

interface UseAIReturn {
  sendMessage: (message: string) => Promise<ChatMessage>;
  isLoading: boolean;
  error: string | null;
}

export function useAI(): UseAIReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(async (userMessage: string): Promise<ChatMessage> => {
    setIsLoading(true);
    setError(null);

    try {
      // Build full behavioral context from all stores
      const context = buildAIContext();
      const contextString = formatContextForAI(context);

      const payload = {
        message: userMessage,
        context: contextString,
        systemPrompt: SYSTEM_PROMPT,
      };

      const webhookUrl = process.env.EXPO_PUBLIC_CHATBOT_WEBHOOK_URL || process.env.EXPO_PUBLIC_WEBHOOK || '';
      const webhookToken = process.env.EXPO_PUBLIC_CHATBOT_WEBHOOK_TOKEN || '';

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (webhookToken) {
        headers.Authorization = `Bearer ${webhookToken}`;
      }

      if (!webhookUrl) {
        throw new Error('AI webhook URL is not configured. Set EXPO_PUBLIC_CHATBOT_WEBHOOK_URL or EXPO_PUBLIC_WEBHOOK.');
      }

      const requestUrl = webhookUrl;
      const requestBody = payload;

      const response = await fetch(requestUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        const trimmedError = errorText.trim();
        let errorData: any = {};
        if (trimmedError) {
          try {
            errorData = JSON.parse(trimmedError);
          } catch {
            errorData = { message: trimmedError };
          }
        }
        throw new Error(
          errorData?.message || errorData?.error || `AI webhook error: ${response.status}`
        );
      }

      const responseText = await response.text();
      const trimmedText = responseText.trim();
      let data: any = {};
      if (trimmedText) {
        try {
          data = JSON.parse(trimmedText);
        } catch {
          data = trimmedText;
        }
      }

      const aiText =
        typeof data === 'string'
          ? data
          : data?.content ||
            data?.message ||
            data?.result ||
            data?.output ||
            data?.choices?.[0]?.message?.content ||
            data?.choices?.[0]?.text;

      const finalText =
        typeof aiText === 'string' && aiText.trim().length > 0
          ? aiText
          : responseText ||
            "I'm having trouble processing that right now. Could you rephrase?";

      const responseMessage: ChatMessage = {
        id: randomUUID(),
        role: 'assistant',
        content: finalText,
        timestamp: new Date().toISOString(),
        metadata: data?.metadata || null,
      };

      setIsLoading(false);
      return responseMessage;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'AI request failed';
      console.error('AI Webhook Error:', errorMessage);
      setError(errorMessage);
      setIsLoading(false);

      return {
        id: randomUUID(),
        role: 'assistant',
        content: `⚠️ I couldn't connect to the AI service. Error: ${errorMessage}\n\nPlease check your internet connection and try again.`,
        timestamp: new Date().toISOString(),
      };
    }
  }, []);

  return { sendMessage, isLoading, error };
}
