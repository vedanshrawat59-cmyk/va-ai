import React, { useState } from 'react';
import {
  MessageSquare,
  Plus,
  Search,
  Pin,
  Folder,
  Trash2,
  Edit2,
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Settings,
  HelpCircle,
  X,
  Download,
  FolderPlus,
} from 'lucide-react';
import { Chat, Project, UserSettings } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  chats: Chat[];
  activeChatId: string;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
  onRenameChat: (chatId: string, newTitle: string) => void;
  onTogglePinChat: (chatId: string) => void;
  onExportChat: (chat: Chat) => void;
  projects: Project[];
  activeProjectId?: string;
  onSelectProject: (projectId?: string) => void;
  onOpenCreateProject: () => void;
  onOpenSettings: () => void;
  onOpenSearch: () => void;
  settings: UserSettings;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onRenameChat,
  onTogglePinChat,
  onExportChat,
  projects,
  activeProjectId,
  onSelectProject,
  onOpenCreateProject,
  onOpenSettings,
  onOpenSearch,
  settings,
}) => {
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [activeMenuChatId, setActiveMenuChatId] = useState<string | null>(null);
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  // Group chats chronologically
  const now = Date.now();
  const ONE_DAY = 24 * 60 * 60 * 1000;

  const filteredChats = activeProjectId
    ? chats.filter((c) => c.projectId === activeProjectId)
    : chats;

  const pinnedChats = filteredChats.filter((c) => c.isPinned);
  const unpinnedChats = filteredChats.filter((c) => !c.isPinned);

  const todayChats = unpinnedChats.filter((c) => now - c.updatedAt < ONE_DAY);
  const yesterdayChats = unpinnedChats.filter(
    (c) => now - c.updatedAt >= ONE_DAY && now - c.updatedAt < 2 * ONE_DAY
  );
  const last7DaysChats = unpinnedChats.filter(
    (c) => now - c.updatedAt >= 2 * ONE_DAY && now - c.updatedAt < 7 * ONE_DAY
  );
  const olderChats = unpinnedChats.filter((c) => now - c.updatedAt >= 7 * ONE_DAY);

  const handleStartRename = (chat: Chat) => {
    setEditingChatId(chat.id);
    setEditingTitle(chat.title);
    setActiveMenuChatId(null);
  };

  const handleSaveRename = (chatId: string) => {
    if (editingTitle.trim()) {
      onRenameChat(chatId, editingTitle.trim());
    }
    setEditingChatId(null);
  };

  const renderChatRow = (chat: Chat) => {
    const isActive = chat.id === activeChatId;
    const isEditing = chat.id === editingChatId;

    return (
      <div
        key={chat.id}
        className={`group relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all cursor-pointer ${
          isActive
            ? 'bg-[#EFECE6] dark:bg-[#282421] text-[#1F1E1D] dark:text-[#FAF8F5] font-medium shadow-xs'
            : 'text-[#5A554E] dark:text-[#B5AFA6] hover:bg-[#F3EFE9] dark:hover:bg-[#201D1A]'
        }`}
        onClick={() => !isEditing && onSelectChat(chat.id)}
      >
        <MessageSquare
          className={`w-4 h-4 shrink-0 ${
            isActive ? 'text-[#D97746]' : 'text-[#8A847C] dark:text-[#78726A]'
          }`}
        />

        {isEditing ? (
          <input
            type="text"
            value={editingTitle}
            onChange={(e) => setEditingTitle(e.target.value)}
            onBlur={() => handleSaveRename(chat.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveRename(chat.id);
              if (e.key === 'Escape') setEditingChatId(null);
            }}
            autoFocus
            className="flex-1 bg-white dark:bg-[#151312] border border-[#D97746] rounded px-1.5 py-0.5 text-xs text-[#1F1E1D] dark:text-white outline-none"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="flex-1 truncate">{chat.title}</span>
        )}

        {chat.isPinned && !isEditing && (
          <Pin className="w-3 h-3 text-[#D97746] shrink-0" />
        )}

        {/* Hover action menu trigger */}
        {!isEditing && (
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveMenuChatId(activeMenuChatId === chat.id ? null : chat.id);
              }}
              className={`p-1 rounded-md text-[#8A847C] hover:text-[#1F1E1D] dark:hover:text-[#E8E6E3] hover:bg-[#E5E1D9] dark:hover:bg-[#332F2A] transition-opacity ${
                isActive || activeMenuChatId === chat.id
                  ? 'opacity-100'
                  : 'opacity-0 group-hover:opacity-100'
              }`}
              title="Chat options"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>

            {/* Dropdown Options */}
            {activeMenuChatId === chat.id && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMenuChatId(null);
                  }}
                />
                <div
                  className="absolute right-0 top-full mt-1 w-44 rounded-xl bg-[#FAF8F5] dark:bg-[#201D1A] border border-[#E3DFD8] dark:border-[#38332D] shadow-xl p-1 z-50 text-xs"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => onTogglePinChat(chat.id)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left hover:bg-[#EFECE6] dark:hover:bg-[#2B2723] text-[#4A4540] dark:text-[#C5BFB7]"
                  >
                    <Pin className="w-3.5 h-3.5" />
                    <span>{chat.isPinned ? 'Unpin chat' : 'Pin chat'}</span>
                  </button>

                  <button
                    onClick={() => handleStartRename(chat)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left hover:bg-[#EFECE6] dark:hover:bg-[#2B2723] text-[#4A4540] dark:text-[#C5BFB7]"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Rename</span>
                  </button>

                  <button
                    onClick={() => {
                      onExportChat(chat);
                      setActiveMenuChatId(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left hover:bg-[#EFECE6] dark:hover:bg-[#2B2723] text-[#4A4540] dark:text-[#C5BFB7]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Markdown</span>
                  </button>

                  <div className="my-1 border-t border-[#EFECE6] dark:divide-[#2B2723]" />

                  <button
                    onClick={() => {
                      onDeleteChat(chat.id);
                      setActiveMenuChatId(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden backdrop-blur-xs"
          onClick={onClose}
        />
      )}

      {/* Main Sidebar Container */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-72 bg-[#F5F2EB] dark:bg-[#151312] border-r border-[#E8E4DF] dark:border-[#262320] flex flex-col transition-transform duration-300 ease-in-out shrink-0 select-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:-translate-x-full lg:w-0 lg:border-none'
        }`}
      >
        {/* Top Header & Brand */}
        <div className="p-3.5 pb-2 flex items-center justify-between border-b border-[#E8E4DF] dark:border-[#262320]">
          <div className="flex items-center gap-2.5">
            {/* Claude-inspired Terracotta Geometric Star Icon */}
            <div className="w-8 h-8 rounded-xl bg-[#D97746] flex items-center justify-center text-white shadow-xs">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 32 32">
                <path d="M16 2a2 2 0 0 1 2 2v8.586l6.071-6.072a2 2 0 1 1 2.828 2.828L20.828 15.414H29.5a2 2 0 1 1 0 4h-8.672l6.072 6.071a2 2 0 1 1-2.828 2.828L18 22.242V30a2 2 0 1 1-4 0v-7.758l-6.071 6.072a2 2 0 1 1-2.828-2.828L11.172 19.414H2.5a2 2 0 1 1 0-4h8.672L5.1 9.342a2 2 0 1 1 2.828-2.828L14 12.586V4a2 2 0 0 1 2-2z" />
              </svg>
            </div>
            <div>
              <span className="font-serif font-bold text-lg tracking-tight text-[#1F1E1D] dark:text-[#FAF8F5]">
                VA AI
              </span>
              <span className="ml-1.5 text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold">
                Ultra Free
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8A847C] hover:bg-[#EFECE6] dark:hover:bg-[#221F1C] lg:hidden"
            title="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Action Buttons */}
        <div className="p-3 space-y-1.5">
          {/* Start New Chat */}
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 1024) onClose();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#1E1B18] border border-[#E3DFD8] dark:border-[#332F2A] hover:border-[#D97746]/50 text-[#1F1E1D] dark:text-[#FAF8F5] text-sm font-medium transition-all shadow-xs group"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#D97746] group-hover:rotate-90 transition-transform" />
              <span>Start new chat</span>
            </div>
            <kbd className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#EFECE6] dark:bg-[#2B2723] text-[#8A847C] dark:text-[#9A938A]">
              ⌘K
            </kbd>
          </button>

          {/* Quick Search */}
          <button
            onClick={onOpenSearch}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#736D66] dark:text-[#9E978F] hover:bg-[#EFECE6] dark:hover:bg-[#201D1A] transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-[#8A847C]" />
            <span>Search conversations...</span>
          </button>
        </div>

        {/* Scrollable Conversation History & Projects */}
        <div className="flex-1 overflow-y-auto px-3 py-1 space-y-4">
          {/* Projects Section (Claude Projects) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-[#8A847C] dark:text-[#888177]">
              <button
                onClick={() => setProjectsExpanded(!projectsExpanded)}
                className="flex items-center gap-1 hover:text-[#1F1E1D] dark:hover:text-[#E8E6E3] transition-colors"
              >
                {projectsExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
                <span>PROJECTS</span>
              </button>

              <button
                onClick={onOpenCreateProject}
                className="p-1 rounded hover:bg-[#EFECE6] dark:hover:bg-[#25221F] text-[#8A847C] hover:text-[#D97746] transition-colors"
                title="Create project"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            </div>

            {projectsExpanded && (
              <div className="space-y-0.5 pl-1">
                <button
                  onClick={() => onSelectProject(undefined)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                    !activeProjectId
                      ? 'bg-[#EFECE6] dark:bg-[#25221F] text-[#1F1E1D] dark:text-[#FAF8F5] font-medium'
                      : 'text-[#6B655F] dark:text-[#A8A199] hover:bg-[#F0ECE5] dark:hover:bg-[#1E1B18]'
                  }`}
                >
                  <span className="truncate">All Conversations</span>
                  <span className="text-[10px] text-[#8A847C]">{chats.length}</span>
                </button>

                {projects.map((proj) => {
                  const isProjActive = activeProjectId === proj.id;
                  const projChatCount = chats.filter((c) => c.projectId === proj.id).length;
                  return (
                    <button
                      key={proj.id}
                      onClick={() => onSelectProject(proj.id)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                        isProjActive
                          ? 'bg-[#EFECE6] dark:bg-[#25221F] text-[#1F1E1D] dark:text-[#FAF8F5] font-medium'
                          : 'text-[#6B655F] dark:text-[#A8A199] hover:bg-[#F0ECE5] dark:hover:bg-[#1E1B18]'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: proj.color }}
                        />
                        <span className="truncate">{proj.name}</span>
                      </div>
                      <span className="text-[10px] text-[#8A847C]">{projChatCount}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pinned Chats */}
          {pinnedChats.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-semibold tracking-wider uppercase text-[#8A847C] dark:text-[#888177]">
                Pinned
              </div>
              <div className="space-y-0.5">{pinnedChats.map(renderChatRow)}</div>
            </div>
          )}

          {/* Today */}
          {todayChats.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-semibold tracking-wider uppercase text-[#8A847C] dark:text-[#888177]">
                Today
              </div>
              <div className="space-y-0.5">{todayChats.map(renderChatRow)}</div>
            </div>
          )}

          {/* Yesterday */}
          {yesterdayChats.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-semibold tracking-wider uppercase text-[#8A847C] dark:text-[#888177]">
                Yesterday
              </div>
              <div className="space-y-0.5">{yesterdayChats.map(renderChatRow)}</div>
            </div>
          )}

          {/* Previous 7 Days */}
          {last7DaysChats.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-semibold tracking-wider uppercase text-[#8A847C] dark:text-[#888177]">
                Previous 7 Days
              </div>
              <div className="space-y-0.5">{last7DaysChats.map(renderChatRow)}</div>
            </div>
          )}

          {/* Older */}
          {olderChats.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-semibold tracking-wider uppercase text-[#8A847C] dark:text-[#888177]">
                Previous 30 Days
              </div>
              <div className="space-y-0.5">{olderChats.map(renderChatRow)}</div>
            </div>
          )}
        </div>

        {/* Bottom Profile & Pro Section */}
        <div className="p-3 border-t border-[#E8E4DF] dark:border-[#262320] bg-[#FAF8F5]/80 dark:bg-[#151312]/80 space-y-2">
          {/* Claude Ultra Free Unlocked Banner */}
          <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-500/10 via-[#D97746]/10 to-amber-500/10 border border-emerald-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[#1F1E1D] dark:text-[#FAF8F5] flex items-center gap-1.5">
                  <span>VA Ultra Free</span>
                  <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold">
                    UNBOUNDED
                  </span>
                </div>
                <div className="text-[10px] text-[#736D66] dark:text-[#9E978F]">
                  All models, thinking, tools & artifacts 100% free
                </div>
              </div>
            </div>
          </div>

          {/* User Profile Card */}
          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-[#EFECE6] dark:hover:bg-[#221F1C] transition-colors text-left"
            >
              <div className="flex items-center gap-2.5 truncate">
                <div className="w-8 h-8 rounded-full bg-[#E5DFD5] dark:bg-[#2C2723] text-[#1F1E1D] dark:text-[#FAF8F5] font-serif font-bold text-xs flex items-center justify-center shrink-0 border border-[#D8D2C7] dark:border-[#3D3732]">
                  {settings.userName.slice(0, 2).toUpperCase() || 'VA'}
                </div>
                <div className="truncate">
                  <div className="text-xs font-semibold text-[#1F1E1D] dark:text-[#FAF8F5] truncate">
                    {settings.userName}
                  </div>
                  <div className="text-[10px] text-[#8A847C] dark:text-[#888177] truncate">
                    {settings.userEmail}
                  </div>
                </div>
              </div>
              <Settings className="w-4 h-4 text-[#8A847C]" />
            </button>

            {/* Profile Menu Popup */}
            {profileMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setProfileMenuOpen(false)}
                />
                <div className="absolute bottom-full left-0 mb-2 w-full rounded-2xl bg-[#FAF8F5] dark:bg-[#1E1B18] border border-[#E3DFD8] dark:border-[#38332D] shadow-xl p-1.5 z-50 text-xs space-y-1">
                  <button
                    onClick={() => {
                      onOpenSettings();
                      setProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#EFECE6] dark:hover:bg-[#262320] text-[#4A4540] dark:text-[#C5BFB7]"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Settings & Custom Instructions</span>
                  </button>

                  <button
                    onClick={() => {
                      onOpenCreateProject();
                      setProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#EFECE6] dark:hover:bg-[#262320] text-[#4A4540] dark:text-[#C5BFB7]"
                  >
                    <Folder className="w-4 h-4" />
                    <span>Projects & Knowledge Base</span>
                  </button>

                  <div className="my-1 border-t border-[#EFECE6] dark:border-[#2B2723]" />

                  <div className="px-3 py-1.5 text-[11px] text-[#8A847C]">
                    <span>VA AI v3.7 • Gemini Full-Stack</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
