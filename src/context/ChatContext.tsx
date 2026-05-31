import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Conversation, Message } from '../types';
import { streamMessage } from '../services/geminiService';

const STORAGE_KEY = 'gemini-chatbot-conversations';

interface ChatContextValue {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  isStreaming: boolean;
  error: string | null;
  theme: 'dark' | 'light';
  createNewConversation: () => void;
  selectConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  sendMessage: (content: string) => Promise<void>;
  clearError: () => void;
  toggleTheme: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function makeTitle(content: string): string {
  const t = content.trim();
  return t.length > 45 ? t.slice(0, 45) + '…' : t;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Conversation[]) : [];
    } catch {
      return [];
    }
  });

  const [activeId, setActiveId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;

  const createNewConversation = useCallback(() => {
    const conv: Conversation = {
      id: uid(),
      title: 'Nouvelle discussion',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
    setError(null);
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
    setError(null);
  }, []);

  const deleteConversation = useCallback((id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    setActiveId((prev) => (prev === id ? null : prev));
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isStreaming) return;

      // Capture history BEFORE state updates (closure captures current render's state)
      let targetId = activeId;
      const historyForAPI: Message[] =
        conversations.find((c) => c.id === targetId)?.messages ?? [];

      // Create conversation on the fly if none is active
      if (!targetId) {
        const newConv: Conversation = {
          id: uid(),
          title: makeTitle(content),
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setConversations((prev) => [newConv, ...prev]);
        setActiveId(newConv.id);
        targetId = newConv.id;
      }

      const userMsg: Message = {
        id: uid(),
        role: 'user',
        content: content.trim(),
        timestamp: Date.now(),
      };

      const botMsgId = uid();
      const botMsg: Message = {
        id: botMsgId,
        role: 'model',
        content: '',
        timestamp: Date.now(),
      };

      // Add both messages in one update
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== targetId) return c;
          return {
            ...c,
            title: c.messages.length === 0 ? makeTitle(content) : c.title,
            messages: [...c.messages, userMsg, botMsg],
            updatedAt: Date.now(),
          };
        })
      );

      setIsStreaming(true);
      setError(null);

      try {
        await streamMessage(historyForAPI, content.trim(), (chunk) => {
          setConversations((prev) =>
            prev.map((c) => {
              if (c.id !== targetId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === botMsgId ? { ...m, content: m.content + chunk } : m
                ),
              };
            })
          );
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Une erreur est survenue';
        setError(msg);
        // Remove the empty bot placeholder on error
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== targetId) return c;
            return { ...c, messages: c.messages.filter((m) => m.id !== botMsgId) };
          })
        );
      } finally {
        setIsStreaming(false);
      }
    },
    [activeId, isStreaming, conversations]
  );

  const clearError = useCallback(() => setError(null), []);
  const toggleTheme = useCallback(
    () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    []
  );

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        isStreaming,
        error,
        theme,
        createNewConversation,
        selectConversation,
        deleteConversation,
        sendMessage,
        clearError,
        toggleTheme,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChatContext must be used inside <ChatProvider>');
  return ctx;
}
