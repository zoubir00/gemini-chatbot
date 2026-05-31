import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';
import type { Message } from '../types';

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 text-xs bg-[#1a1a1a] text-gray-400 rounded-md hover:text-gray-200 hover:bg-[#333] transition-colors opacity-0 group-hover:opacity-100"
    >
      {copied ? <Check size={11} /> : <Copy size={11} />}
      {copied ? 'Copié' : 'Copier'}
    </button>
  );
}

export function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[75%] bg-[#2f2f2f] rounded-2xl rounded-tr-sm px-4 py-3">
          <p className="text-gray-100 text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 items-start">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold select-none mt-0.5">
        G
      </div>
      <div className="flex-1 min-w-0 chat-message text-gray-100 text-sm">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            pre({ children }) {
              return <>{children}</>;
            },
            code({ className, children }) {
              const match = /language-(\w+)/.exec(className || '');
              const codeText = String(children).replace(/\n$/, '');
              const isBlock = match || codeText.includes('\n');

              if (isBlock) {
                return (
                  <div className="relative group my-3">
                    <SyntaxHighlighter
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      style={oneDark as any}
                      language={match?.[1] || 'text'}
                      PreTag="div"
                      customStyle={{ borderRadius: '0.5rem', fontSize: '0.8125rem', margin: 0 }}
                    >
                      {codeText}
                    </SyntaxHighlighter>
                    <CopyButton text={codeText} />
                  </div>
                );
              }

              return (
                <code className="bg-white/10 px-1.5 py-0.5 rounded text-pink-300 font-mono text-xs">
                  {children}
                </code>
              );
            },
          }}
        >
          {message.content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
