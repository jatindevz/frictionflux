export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  metadata?: {
    insightType?: string;
    actionSuggested?: string;
    dataReferences?: string[];
  };
}

export interface ChatSession {
  id: string;
  startedAt: string;
  messages: ChatMessage[];
  context: string;             // Context snapshot at session start
}
