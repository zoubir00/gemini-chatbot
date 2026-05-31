import { Plus, MessageSquare, Trash2, Sun, Moon } from 'lucide-react';
import { useChatContext } from '../context/ChatContext';

export function Sidebar() {
  const {
    conversations,
    activeConversation,
    theme,
    createNewConversation,
    selectConversation,
    deleteConversation,
    toggleTheme,
  } = useChatContext();

  return (
    <aside className="w-64 flex-shrink-0 h-full flex flex-col bg-[#171717]">
      {/* New chat button */}
      <div className="p-3">
        <button
          onClick={createNewConversation}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-[#2a2a2a] transition-colors"
        >
          <Plus size={16} />
          Nouvelle discussion
        </button>
      </div>

      {/* Conversation list */}
      <nav className="flex-1 overflow-y-auto px-2 space-y-0.5">
        {conversations.length === 0 && (
          <p className="text-center text-xs text-gray-600 mt-6 px-3">
            Aucune conversation
          </p>
        )}
        {conversations.map((conv) => {
          const isActive = activeConversation?.id === conv.id;
          return (
            <div
              key={conv.id}
              onClick={() => selectConversation(conv.id)}
              className={`group relative flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm transition-colors ${
                isActive
                  ? 'bg-[#2a2a2a] text-gray-100'
                  : 'text-gray-400 hover:bg-[#222222] hover:text-gray-200'
              }`}
            >
              <MessageSquare size={14} className="flex-shrink-0 opacity-60" />
              <span className="flex-1 truncate">{conv.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConversation(conv.id);
                }}
                title="Supprimer"
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-red-400 transition-all flex-shrink-0"
              >
                <Trash2 size={12} />
              </button>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-[#2a2a2a]">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-[#2a2a2a] hover:text-gray-200 transition-colors"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          {theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
        </button>
      </div>
    </aside>
  );
}
