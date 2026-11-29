import React, { useState } from 'react';
import {
  Menu,
  Sparkles,
  ChevronDown,
  Share2,
  Plus,
  Folder,
  Sun,
  Moon,
  Check,
  Brain,
  Sliders,
  Zap,
} from 'lucide-react';
import { ModelId, Project } from '../types';
import { MODELS } from '../utils/constants';

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  selectedModel: ModelId;
  onSelectModel: (model: ModelId) => void;
  onNewChat: () => void;
  onOpenShare: () => void;
  onOpenSettings: () => void;
  onOpenSkills?: () => void;
  activeProject?: Project;
  onOpenProject?: (project: Project) => void;
  theme: 'light' | 'dark' | 'system';
  onToggleTheme: () => void;
  hasApiKey: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  sidebarOpen,
  onToggleSidebar,
  selectedModel,
  onSelectModel,
  onNewChat,
  onOpenShare,
  onOpenSettings,
  onOpenSkills,
  activeProject,
  onOpenProject,
  theme,
  onToggleTheme,
  hasApiKey,
}) => {
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const currentModelInfo = MODELS.find((m) => m.id === selectedModel) || MODELS[0];

  return (
    <header className="h-14 border-b border-[#E8E4DF] dark:border-[#2C2825] bg-[#FAF8F5]/90 dark:bg-[#181614]/90 backdrop-blur-md px-3 sm:px-4 flex items-center justify-between z-20 shrink-0">
      {/* Left section: Sidebar toggle & Model selector */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 sm:p-2 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#262320] transition-colors"
          title={sidebarOpen ? 'Collapse sidebar (Ctrl+B)' : 'Expand sidebar (Ctrl+B)'}
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Model Selector Pill */}
        <div className="relative">
          <button
            onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#E3DFD8] dark:border-[#332F2A] hover:bg-[#F3EFE9] dark:hover:bg-[#24211E] text-[#1F1E1D] dark:text-[#E8E6E3] font-medium text-sm transition-all shadow-xs group"
          >
            <span className="font-serif font-semibold tracking-tight">{currentModelInfo.name}</span>
            {currentModelInfo.supportsThinking && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded-md bg-[#D97746]/10 text-[#C35C2B] dark:text-[#E28859] font-sans font-medium">
                <Brain className="w-3 h-3" />
                Thinking
              </span>
            )}
            <ChevronDown className="w-3.5 h-3.5 text-[#8A847C] dark:text-[#9A938A] group-hover:text-[#1F1E1D] dark:group-hover:text-[#E8E6E3] transition-transform duration-200" />
          </button>

          {/* Model Dropdown Menu */}
          {modelDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setModelDropdownOpen(false)}
              />
              <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#FAF8F5] dark:bg-[#1E1B18] border border-[#E3DFD8] dark:border-[#38332D] shadow-xl p-2 z-40 divide-y divide-[#EFECE6] dark:divide-[#2B2723]">
                <div className="px-3 py-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#8A847C] dark:text-[#9A938A]">
                    Select VA AI Model
                  </div>
                </div>

                <div className="py-1 space-y-1">
                  {MODELS.map((model) => {
                    const isSelected = model.id === selectedModel;
                    return (
                      <button
                        key={model.id}
                        onClick={() => {
                          onSelectModel(model.id);
                          setModelDropdownOpen(false);
                        }}
                        className={`w-full text-left p-3 rounded-xl transition-all flex items-start justify-between gap-3 ${
                          isSelected
                            ? 'bg-[#EFECE6] dark:bg-[#2B2723] text-[#1F1E1D] dark:text-[#E8E6E3]'
                            : 'hover:bg-[#F3EFE9] dark:hover:bg-[#25221F] text-[#4A4540] dark:text-[#C5BFB7]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-semibold text-sm text-[#1F1E1D] dark:text-[#FAF8F5]">
                              {model.name}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-medium bg-[#D97746]/10 text-[#C35C2B] dark:text-[#E28859]">
                              {model.badge}
                            </span>
                          </div>
                          <p className="text-xs text-[#736D66] dark:text-[#9E978F] line-clamp-2">
                            {model.description}
                          </p>
                          <div className="flex items-center gap-3 text-[11px] text-[#8A847C] dark:text-[#888177] pt-0.5">
                            <span>Context: {model.contextWindow}</span>
                            {model.supportsThinking && <span>• Extended Thinking</span>}
                          </div>
                        </div>

                        {isSelected && (
                          <Check className="w-4 h-4 text-[#C35C2B] dark:text-[#E28859] shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Project Tag (if active) */}
        {activeProject && (
          <button
            onClick={() => onOpenProject?.(activeProject)}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFECE6] dark:bg-[#282522] text-[#4A4540] dark:text-[#D1CBC3] text-xs font-medium hover:bg-[#E5E1D9] dark:hover:bg-[#332F2A] transition-colors"
          >
            <Folder className="w-3.5 h-3.5" style={{ color: activeProject.color }} />
            <span className="truncate max-w-[140px]">{activeProject.name}</span>
          </button>
        )}
      </div>

      {/* Right section: Skills Hub, New chat, Share, Theme, Settings */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Claude Skills Hub Button */}
        {onOpenSkills && (
          <button
            onClick={onOpenSkills}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-semibold hover:bg-amber-500/20 transition-all shadow-xs"
            title="Open Claude Skills Hub & Commands"
          >
            <Zap className="w-3.5 h-3.5 fill-current text-amber-600 dark:text-amber-400" />
            <span className="hidden sm:inline">Skills (12)</span>
          </button>
        )}

        {/* New Chat Button */}
        <button
          onClick={onNewChat}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D97746] hover:bg-[#C35C2B] text-white text-xs sm:text-sm font-medium transition-all shadow-xs"
          title="Start a new conversation"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Chat</span>
        </button>

        {/* Share Button */}
        <button
          onClick={onOpenShare}
          className="p-2 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#262320] transition-colors"
          title="Share conversation"
          aria-label="Share conversation"
        >
          <Share2 className="w-4 h-4" />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#262320] transition-colors"
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label="Toggle color theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-lg text-[#6B655F] dark:text-[#A8A199] hover:bg-[#EFECE6] dark:hover:bg-[#262320] transition-colors"
          title="Settings & Persona"
          aria-label="Settings"
        >
          <Sliders className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
