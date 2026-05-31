import { useState, useRef, useCallback } from 'react';
import { ArrowUp } from 'lucide-react';
import { useChatContext } from '../context/ChatContext';

export function MessageInput() {
  const { sendMessage, isStreaming } = useChatContext();
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(async () => {
    const msg = value.trim();
    if (!msg || isStreaming) return;
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    await sendMessage(msg);
  }, [value, isStreaming, sendMessage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  const canSend = value.trim().length > 0 && !isStreaming;

  return (
    <div className="px-4 pb-4 pt-2 flex-shrink-0">
      <div className="max-w-3xl mx-auto">
        <div className="relative flex items-end bg-[#2f2f2f] rounded-2xl border border-[#3a3a3a] focus-within:border-[#555] transition-colors">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Message Gemini…"
            rows={1}
            disabled={isStreaming}
            className="flex-1 bg-transparent text-gray-100 placeholder-gray-500 text-sm px-4 py-3.5 resize-none outline-none leading-relaxed disabled:opacity-60"
            style={{ maxHeight: '200px' }}
          />
          <div className="flex-shrink-0 p-2">
            <button
              onClick={handleSend}
              disabled={!canSend}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                canSend
                  ? 'bg-white text-gray-900 hover:bg-gray-200'
                  : 'bg-[#3a3a3a] text-gray-600 cursor-not-allowed'
              }`}
              aria-label="Envoyer"
            >
              <ArrowUp size={16} />
            </button>
          </div>
        </div>
        <p className="text-center text-xs text-gray-600 mt-2">
          Gemini peut faire des erreurs. Vérifiez les informations importantes.
        </p>
      </div>
    </div>
  );
}
