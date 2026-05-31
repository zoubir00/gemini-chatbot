import { useEffect, useRef } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useChatContext } from '../context/ChatContext';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { TypingIndicator } from './TypingIndicator';
import { MODEL_NAME } from '../services/geminiService';

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-5 select-none px-4">
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
        G
      </div>
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-semibold text-gray-200">Comment puis-je vous aider ?</h1>
        <p className="text-sm text-gray-500">
          Posez une question ou sélectionnez une conversation dans la barre latérale
        </p>
      </div>
    </div>
  );
}

export function ChatWindow() {
  const { activeConversation, isStreaming, error, clearError } = useChatContext();
  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = activeConversation?.messages ?? [];
  const lastMsg = messages[messages.length - 1];
  const showTyping = isStreaming && lastMsg?.role === 'model' && lastMsg.content === '';
  const displayMessages = showTyping ? messages.slice(0, -1) : messages;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, lastMsg?.content]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#212121]">
      {/* Header */}
      <header className="h-14 flex items-center justify-center border-b border-[#2a2a2a] flex-shrink-0">
        <div className="flex items-center gap-2 text-gray-300 text-sm font-medium">
          <Sparkles size={14} className="text-blue-400" />
          {MODEL_NAME}
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
            {displayMessages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {showTyping && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="mx-4 mb-2 flex items-start gap-3 bg-red-900/30 border border-red-700/50 text-red-400 text-sm px-4 py-3 rounded-xl flex-shrink-0">
          <span className="flex-1 leading-relaxed">{error}</span>
          <button onClick={clearError} className="flex-shrink-0 hover:text-red-300 mt-0.5" aria-label="Fermer">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Input */}
      <MessageInput />
    </div>
  );
}
