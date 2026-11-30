import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '../lib/storage/asyncStorage';
import { ChatMessage, ChatSession } from '../types/chat';
import { randomUUID } from '../lib/uuid';

interface ChatStore {
  sessions: ChatSession[];
  activeSessionId: string | null;
  initialize: () => void;
  addMessage: (sessionId: string, message: ChatMessage) => void;
  createSession: (contextSnapshot: string) => string;
  setActiveSession: (id: string) => void;
  deleteSession: (id: string) => void;
  clearAllSessions: () => void;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeSessionId: null,

      initialize: () => {
        const state = get();
        let changed = false;
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        const newSessions = state.sessions.map(session => {
          let sessionChanged = false;
          let newSessionId = session.id;
          
          // Migrate session ID if it doesn't match UUID format
          if (!uuidRegex.test(session.id)) {
            newSessionId = randomUUID();
            sessionChanged = true;
            changed = true;
          }

          const newMessages = session.messages.map(msg => {
            // Migrate message ID if it doesn't match UUID format
            if (!uuidRegex.test(msg.id)) {
              changed = true;
              return { ...msg, id: randomUUID() };
            }
            return msg;
          });

          if (sessionChanged || changed) {
            return { ...session, id: newSessionId, messages: newMessages };
          }
          return session;
        });

        if (changed) {
          console.log('🔄 Migrating legacy chat IDs to standard UUIDs...');
          set({ sessions: newSessions });
          if (state.activeSessionId && !uuidRegex.test(state.activeSessionId)) {
             set({ activeSessionId: null });
          }
        }
      },
      addMessage: (sessionId, message) => set(state => ({
        sessions: state.sessions.map(s => 
          s.id === sessionId 
            ? { ...s, messages: [...s.messages, message] }
            : s
        )
      })),
      createSession: (contextSnapshot) => {
        const id = randomUUID();
        set(state => ({
          activeSessionId: id,
          sessions: [{
            id,
            startedAt: new Date().toISOString(),
            messages: [],
            context: contextSnapshot,
          }, ...state.sessions].slice(0, 50) // Keep last 50 sessions
        }));
        return id;
      },
      setActiveSession: (id) => set({ activeSessionId: id }),
      deleteSession: (id) => set(state => ({
        sessions: state.sessions.filter(s => s.id !== id),
        activeSessionId: state.activeSessionId === id ? (state.sessions.length > 1 ? state.sessions.find(s => s.id !== id)?.id || null : null) : state.activeSessionId
      })),
      clearAllSessions: () => set({ sessions: [], activeSessionId: null }),
    }),
    {
      name: 'frictionflux-chat',
      storage: createJSONStorage(() => storage),
    }
  )
);
