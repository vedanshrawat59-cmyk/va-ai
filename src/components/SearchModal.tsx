import React, { useState, useEffect, useRef } from 'react';
import { Search, X, MessageSquare, ArrowRight } from 'lucide-react';
import { Chat } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  chats: Chat[];
  onSelectChat: (chatId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  chats,
  onSelectChat,
}) => {
  if (!isOpen) return null;

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = chats.filter((chat) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const titleMatch = chat.title.toLowerCase().includes(q);
    const messageMatch = chat.messages.some((m) =>
      m.content.toLowerCase().includes(q)
    );
    return titleMatch || messageMatch;
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        onSelectChat(results[selectedIndex].id);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl bg-[#FAF8F5] dark:bg-[#1C1A18] border border-[#E3DFD8] dark:border-[#38332D] shadow-2xl overflow-hidden flex flex-col">
        {/* Search Input Bar */}
        <div className="h-14 px-4 border-b border-[#E8E4DF] dark:border-[#2C2825] flex items-center gap-3 shrink-0">
          <Search className="w-4 h-4 text-[#8A847C]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search all conversations or messages..."
            className="flex-1 bg-transparent text-sm text-[#1F1E1D] dark:text-[#FAF8F5] outline-none placeholder-[#8A847C]"
          />
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#EFECE6] dark:bg-[#2B2723] text-[#8A847C]">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1 text-xs">
          {results.length === 0 ? (
            <div className="p-8 text-center text-[#8A847C]">
              No conversations found matching "{query}"
            </div>
          ) : (
            results.map((chat, idx) => {
              const isSelected = idx === selectedIndex;
              const lastMsg = chat.messages[chat.messages.length - 1];

              return (
                <div
                  key={chat.id}
                  onClick={() => {
                    onSelectChat(chat.id);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#EFECE6] dark:bg-[#282421] text-[#1F1E1D] dark:text-[#FAF8F5]'
                      : 'hover:bg-[#F3EFE9] dark:hover:bg-[#201D1A] text-[#5A554E] dark:text-[#B5AFA6]'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate mr-2">
                    <MessageSquare
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-[#D97746]' : 'text-[#8A847C]'
                      }`}
                    />
                    <div className="truncate">
                      <div className="font-medium truncate text-sm">
                        {chat.title}
                      </div>
                      {lastMsg && (
                        <div className="text-[11px] text-[#8A847C] truncate mt-0.5">
                          {lastMsg.content.slice(0, 80)}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] text-[#8A847C]">
                      {new Date(chat.updatedAt).toLocaleDateString()}
                    </span>
                    {isSelected && <ArrowRight className="w-3.5 h-3.5 text-[#D97746]" />}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
